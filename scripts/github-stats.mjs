#!/usr/bin/env node
/**
 * Live GitHub Stats & Contribution Heatmap Fetcher (Source of Truth for @Burnsedia)
 *
 * Fetches real public profile, most recently pushed repos, and the 52-week
 * contribution heatmap for @Burnsedia, writing src/data/github-stats.json.
 *
 * Usage:
 *   npm run stats
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME || 'Burnsedia';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/github-stats.json');

function buildHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'baileyburnsed.dev-stats-fetcher',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchAllOwnedRepos(username) {
  const repos = [];
  let page = 1;
  while (true) {
    const batch = await fetchJson(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&per_page=100&page=${page}&sort=pushed`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return repos;
}

async function fetchContributionHeatmap(username) {
  const url = `https://github.com/users/${encodeURIComponent(username)}/contributions`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'baileyburnsed.dev-stats-fetcher',
      Accept: 'text/html',
    },
  });
  if (!res.ok) {
    return { totalContributions: 0, days: [] };
  }
  const html = await res.text();

  // Extract total yearly contributions heading (e.g. "1,234 contributions in the last year")
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalContributions = totalMatch ? Number(totalMatch[1].replaceAll(',', '')) : 0;

  // Map tooltip counts by cell id: <tool-tip ... for="contribution-day-component-X-Y">12 contributions on ...</tool-tip>
  const countById = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
    const id = m[1];
    const label = m[2].trim();
    const numMatch = label.match(/^(\d+)\s+contribution/i);
    countById.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  // Extract each day cell with id, data-date, and data-level
  const days = [];
  for (const m of html.matchAll(/<td\b([^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*)>/g)) {
    const attrs = m[1];
    const date = m[2];
    const levelMatch = attrs.match(/data-level="(\d)"/);
    const idMatch = attrs.match(/id="([^"]+)"/);
    const level = levelMatch ? Number(levelMatch[1]) : 0;
    const count = idMatch && countById.has(idMatch[1]) ? countById.get(idMatch[1]) : 0;
    days.push({ date, level, count });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const computedTotal =
    totalContributions > 0
      ? totalContributions
      : days.reduce((sum, d) => sum + d.count, 0);

  return {
    totalContributions: computedTotal,
    days,
  };
}

function mapRepo(r) {
  return {
    name: r.name,
    description: r.description || '',
    htmlUrl: r.html_url,
    homepage: r.homepage || '',
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    language: r.language || '',
    pushedAt: r.pushed_at || '',
  };
}

export async function fetchGitHubStats(username = USERNAME) {
  const [profile, repos, contributions] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`),
    fetchAllOwnedRepos(username),
    fetchContributionHeatmap(username),
  ]);

  const originalRepos = repos.filter((r) => !r.fork && !r.archived);
  const totalStars = originalRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = originalRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const langCounts = new Map();
  for (const repo of originalRepos) {
    if (repo.language) {
      langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
    }
  }

  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([language, count]) => ({ language, count }));

  const topRepos = [...originalRepos]
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0) || (b.pushed_at || '').localeCompare(a.pushed_at || ''))
    .slice(0, 6)
    .map(mapRepo);

  const recentRepos = [...originalRepos]
    .sort((a, b) => (b.pushed_at || '').localeCompare(a.pushed_at || ''))
    .slice(0, 6)
    .map(mapRepo);

  const createdYear = profile.created_at ? new Date(profile.created_at).getUTCFullYear() : 2018;
  const currentYear = new Date().getUTCFullYear();
  const yearsOnGithub = Math.max(1, currentYear - createdYear);

  return {
    username: profile.login || username,
    profileUrl: profile.html_url || `https://github.com/${username}`,
    fetchedAt: new Date().toISOString(),
    publicRepos: profile.public_repos ?? repos.length,
    originalRepos: originalRepos.length,
    totalStars,
    totalForks,
    followers: profile.followers ?? 0,
    createdAt: profile.created_at || '',
    yearsOnGithub,
    topLanguages,
    topRepos,
    recentRepos,
    contributions,
  };
}

async function main() {
  const stats = await fetchGitHubStats(USERNAME);
  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(stats, null, 2)}\n`, 'utf8');

  console.log(`\n=== GitHub Source of Truth: @${stats.username} ===`);
  console.log(`Synced at:       ${stats.fetchedAt}`);
  console.log(`Public repos:    ${stats.publicRepos} (${stats.originalRepos} original, non-fork)`);
  console.log(`Total stars:     ${stats.totalStars}`);
  console.log(`Followers:       ${stats.followers}`);
  console.log(`Contributions:   ${stats.contributions.totalContributions} (${stats.contributions.days.length} days)`);
  console.log(`Recent repos:    ${stats.recentRepos.map((r) => r.name).join(', ')}`);
  console.log(`Saved snapshot → ${path.relative(process.cwd(), OUTPUT_PATH)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('Failed to fetch GitHub stats:', err.message);
    process.exitCode = 1;
  });
}
