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

export interface ContributionDay {
  date: string;
  level: number;
  count: number;
}

export interface ContributionHeatmap {
  totalContributions: number;
  days: ContributionDay[];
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
  recentRepos: RepoHighlight[];
  contributions: ContributionHeatmap;
}

const fallbackStats: GitHubStats = snapshot as GitHubStats;

export async function getGitHubStats(): Promise<GitHubStats> {
  return fallbackStats;
}
