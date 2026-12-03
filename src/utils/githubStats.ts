import snapshot from '../data/github-stats.json';

export interface LanguageStat {
  language: string;
  count: number;
}

export interface RepoHighlight {
  name: string;
  description: string;
  htmlUrl: string;
  homepage: string;
  stars: number;
  forks: number;
  language: string;
  pushedAt: string;
}

export interface GitHubStats {
  username: string;
  profileUrl: string;
  fetchedAt: string;
  publicRepos: number;
  originalRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  createdAt: string;
  yearsOnGithub: number;
  topLanguages: LanguageStat[];
  topRepos: RepoHighlight[];
}

const fallbackStats: GitHubStats = snapshot;

/**
 * Returns Bailey's verified GitHub stats.
 * Uses the committed snapshot by default for fast, reliable offline/CI builds,
 * and supports live build-time refresh when FETCH_GITHUB_STATS=1 is set.
 */
export async function getGitHubStats(): Promise<GitHubStats> {
  if (process.env.FETCH_GITHUB_STATS !== '1') {
    return fallbackStats;
  }

  const username = fallbackStats.username || 'Burnsedia';
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'baileyburnsed.dev-astro-build',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: controller.signal,
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&per_page=100&sort=updated`,
        { headers, signal: controller.signal }
      ),
    ]);
    clearTimeout(timer);

    if (!profileRes.ok || !reposRes.ok) {
      return fallbackStats;
    }

    const profile = (await profileRes.json()) as {
      login?: string;
      html_url?: string;
      public_repos?: number;
      followers?: number;
      created_at?: string;
    };
    const repos = (await reposRes.json()) as Array<{
      name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      fork: boolean;
      stargazers_count: number;
      forks_count: number;
      language: string | null;
      pushed_at: string | null;
    }>;

    const original = repos.filter((r) => !r.fork);
    const totalStars = original.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const totalForks = original.reduce((sum, r) => sum + (r.forks_count || 0), 0);
    const langCounts = new Map<string, number>();
    for (const r of original) {
      if (r.language) {
        langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
      }
    }

    const createdYear = profile.created_at
      ? new Date(profile.created_at).getUTCFullYear()
      : new Date(fallbackStats.createdAt || '2018-01-01').getUTCFullYear();

    return {
      username: profile.login || username,
      profileUrl: profile.html_url || fallbackStats.profileUrl,
      fetchedAt: new Date().toISOString(),
      publicRepos: profile.public_repos ?? fallbackStats.publicRepos,
      originalRepos: original.length,
      totalStars,
      totalForks,
      followers: profile.followers ?? fallbackStats.followers,
      createdAt: profile.created_at || fallbackStats.createdAt,
      yearsOnGithub: Math.max(1, new Date().getUTCFullYear() - createdYear),
      topLanguages: [...langCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([language, count]) => ({ language, count })),
      topRepos: [...original]
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 6)
        .map((r) => ({
          name: r.name,
          description: r.description ?? '',
          htmlUrl: r.html_url,
          homepage: r.homepage ?? '',
          stars: r.stargazers_count || 0,
          forks: r.forks_count || 0,
          language: r.language ?? '',
          pushedAt: r.pushed_at ?? '',
        })),
    };
  } catch {
    return fallbackStats;
  }
}
