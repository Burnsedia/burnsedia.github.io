import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { getEntrySlug } from '../../utils/content';

interface OgProps {
  title: string;
  description: string;
  eyebrow: string;
  tag?: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        const trimmed = lines[maxLines - 1].replace(/\s+\S*$/, '').trimEnd();
        lines[maxLines - 1] = `${trimmed || lines[maxLines - 1].slice(0, Math.max(0, maxCharsPerLine - 1))}…`;
        return lines;
      }
      current = word;
    } else {
      lines.push(word.slice(0, maxCharsPerLine));
      if (lines.length === maxLines) {
        return lines;
      }
      current = '';
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

function renderOgSvg({ title, description, eyebrow, tag }: OgProps): string {
  const titleLines = wrapText(title, 24, 3);
  const titleFontSize = titleLines.length >= 3 ? 46 : 54;
  const titleLineHeight = titleLines.length >= 3 ? 58 : 68;
  const descLines = wrapText(description, 70, 2);

  const titleStartY = 230;
  const descStartY = titleStartY + titleLines.length * titleLineHeight + 28;

  const titleTspans = titleLines
    .map(
      (line, index) =>
        `<tspan x="96" dy="${index === 0 ? 0 : titleLineHeight}">${escapeXml(line)}</tspan>`
    )
    .join('');

  const descTspans = descLines
    .map(
      (line, index) =>
        `<tspan x="96" dy="${index === 0 ? 0 : 36}">${escapeXml(line)}</tspan>`
    )
    .join('');

  const tagMarkup = tag
    ? `<rect x="268" y="96" width="${Math.min(340, Math.max(120, tag.length * 13 + 40))}" height="38" rx="19" fill="#3a2f7a" stroke="#7cd6f5" stroke-opacity="0.45" stroke-width="1.5" />
       <text x="288" y="121" fill="#e0e7ff" font-family="DejaVu Sans, sans-serif" font-size="18" font-weight="600">${escapeXml(tag.slice(0, 24))}</text>`
    : '';

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f462a3" />
      <stop offset="55%" stop-color="#7cd6f5" />
      <stop offset="100%" stop-color="#f59e3d" />
    </linearGradient>
    <linearGradient id="bgGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#190814" />
      <stop offset="50%" stop-color="#050507" />
      <stop offset="100%" stop-color="#07131a" />
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#f462a3" stroke-opacity="0.08" stroke-width="1" />
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="url(#bgGlow)" />
  <rect width="1200" height="630" fill="url(#grid)" />

  <rect x="48" y="44" width="1104" height="542" rx="16" fill="#171615" fill-opacity="0.95" stroke="#f462a3" stroke-opacity="0.45" stroke-width="2" />
  <rect x="48" y="44" width="1104" height="6" rx="3" fill="url(#accentBar)" />

  <rect x="96" y="96" width="156" height="38" rx="19" fill="#f462a3" fill-opacity="0.18" stroke="#f462a3" stroke-opacity="0.7" stroke-width="1.5" />
  <text x="174" y="121" text-anchor="middle" fill="#f462a3" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700" letter-spacing="1.5">${escapeXml(eyebrow)}</text>
  ${tagMarkup}

  <text x="96" y="${titleStartY}" fill="#ffffff" font-family="DejaVu Sans, sans-serif" font-size="${titleFontSize}" font-weight="700">${titleTspans}</text>

  <text x="96" y="${descStartY}" fill="#d4d4d8" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="400">${descTspans}</text>

  <line x1="96" y1="506" x2="1104" y2="506" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1.5" />

  <polygon points="116,526 132,535 132,553 116,562 100,553 100,535" fill="none" stroke="#7cd6f5" stroke-width="2.5" />
  <circle cx="116" cy="544" r="5" fill="#f462a3" />

  <text x="148" y="551" fill="#ffffff" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">baileyburnsed.dev</text>
  <text x="1104" y="551" text-anchor="end" fill="#7cd6f5" font-family="DejaVu Sans Mono, monospace" font-size="19" font-weight="600">Bailey Burnsed • @Burnsedia</text>
</svg>`;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const [blogPosts, courseLessons] = await Promise.all([
    getCollection('blog'),
    getCollection('courses'),
  ]);

  const blogPaths = blogPosts.map((post) => ({
    params: { slug: `blog/${getEntrySlug(post.id)}` },
    props: {
      title: post.data.seoTitle || post.data.title,
      description: post.data.seoDescription || post.data.description,
      eyebrow: 'BLOG',
      tag: post.data.tags?.[0],
    } satisfies OgProps,
  }));

  const coursePaths = courseLessons.map((lesson) => ({
    params: { slug: `courses/${getEntrySlug(lesson.id)}` },
    props: {
      title: lesson.data.seoTitle || lesson.data.title,
      description: lesson.data.seoDescription || lesson.data.description,
      eyebrow: 'COURSE',
      tag: lesson.data.tags?.[0] ?? 'Django SaaS',
    } satisfies OgProps,
  }));

  return [...blogPaths, ...coursePaths];
};

export const GET: APIRoute = async ({ props }) => {
  const svg = renderOgSvg(props as OgProps);
  const pngBuffer = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
