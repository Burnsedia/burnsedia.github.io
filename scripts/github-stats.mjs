#!/usr/bin/env node
/**
 * Live GitHub Stats Fetcher (Source of Truth for @Burnsedia)
 *
 * Fetches real public profile and repository metrics from the GitHub REST API,
 * writes a typed JSON snapshot to src/data/github-stats.json, and prints a
 * terminal summary.
 *
 * Usage:
 *   npm run stats
 *   GITHUB_USERNAME=Burnsedia GITHUB_TOKEN=ghp_... node scripts/github-stats.mjs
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
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&per_page=100&page=${page}&sort=updated`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return repos;
}

export async function fetchGitHubStats(username = USERNAME) {
  const [profile, repos] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`),
    fetchAllOwnedRepos(username),
  ]);

  const originalRepos = repos.filter((r) => !r.fork);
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
    .map((r) => ({
      name: r.name,
      description: r.description || '',
      htmlUrl: r.html_url,
      homepage: r.homepage || '',
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: r.language || '',
      pushedAt: r.pushed_at || '',
    }));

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
  console.log(`Total forks:     ${stats.totalForks}`);
  console.log(`Followers:       ${stats.followers}`);
  console.log(`Years on GitHub: ${stats.yearsOnGithub}+ (since ${stats.createdAt.slice(0, 4)})`);
  console.log(
    `Top languages:   ${stats.topLanguages.map((l) => `${l.language} (${l.count})`).join(', ')}`
  );
  console.log(`Saved snapshot → ${path.relative(process.cwd(), OUTPUT_PATH)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('Failed to fetch GitHub stats:', err.message);
    process.exitCode = 1;
  });
}
