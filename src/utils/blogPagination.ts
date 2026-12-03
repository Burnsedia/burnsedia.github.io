import type { CollectionEntry } from 'astro:content';
import { getEntrySlug } from './content';

export const BLOG_PAGE_SIZE = 10;

export function sortBlogPosts(posts: CollectionEntry<'blog'>[]) {
  return [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function splitFeaturedAndArchive(posts: CollectionEntry<'blog'>[]) {
  const sorted = sortBlogPosts(posts);
  const featuredPost =
    sorted.find((p) => getEntrySlug(p.id).toLowerCase().includes('casestudy')) ?? sorted[0] ?? null;
  const archivePosts = featuredPost ? sorted.filter((p) => p.id !== featuredPost.id) : sorted;
  const totalPages = Math.max(1, Math.ceil(archivePosts.length / BLOG_PAGE_SIZE));
  return { sorted, featuredPost, archivePosts, totalPages };
}

export function getBlogPageUrl(page: number): string {
  return page <= 1 ? '/blog/' : `/blog/page/${page}/`;
}
