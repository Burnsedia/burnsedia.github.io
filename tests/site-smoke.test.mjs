import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function parseNetlifyRedirectSources() {
  const tomlPath = path.join(ROOT, 'netlify.toml');
  if (!fs.existsSync(tomlPath)) return new Set();
  const content = fs.readFileSync(tomlPath, 'utf8');
  const sources = new Set();
  for (const match of content.matchAll(/from\s*=\s*"([^"]+)"/g)) {
    sources.add(match[1].replace(/\/$/, '') || '/');
  }
  return sources;
}

function resolveInternalHref(rawHref, redirects) {
  const clean = rawHref.split('#')[0].split('?')[0];
  if (!clean || clean === '/') {
    return fs.existsSync(path.join(DIST_DIR, 'index.html'));
  }

  const normalized = clean.replace(/\/$/, '');
  if (redirects.has(normalized) || redirects.has(clean)) {
    return true;
  }

  const rel = clean.replace(/^\/+/, '');
  const exactFile = path.join(DIST_DIR, rel);
  const indexFile = path.join(DIST_DIR, rel, 'index.html');
  return (
    (fs.existsSync(exactFile) && fs.statSync(exactFile).isFile()) ||
    fs.existsSync(indexFile)
  );
}

test('dist build output and core routes exist', () => {
  assert.ok(fs.existsSync(DIST_DIR), 'dist/ directory missing — run `npm run build` first');

  const requiredFiles = [
    'index.html',
    'about/index.html',
    'blog/index.html',
    'courses/index.html',
    'services/index.html',
    'products/index.html',
    'stack/index.html',
    'legal/index.html',
    'newsletter/index.html',
    'socials/index.html',
    'rss.xml',
    'sitemap-index.xml',
    'robots.txt',
    'sw.js',
  ];

  for (const rel of requiredFiles) {
    const full = path.join(DIST_DIR, rel);
    assert.ok(fs.existsSync(full), `Missing required built asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `Built asset is empty: ${rel}`);
  }
});

test('every built HTML page has valid JSON-LD structured data and core SEO tags', () => {
  const htmlFiles = walkFiles(DIST_DIR).filter((file) => file.endsWith('.html'));
  assert.ok(htmlFiles.length >= 20, `Expected at least 20 HTML pages, found ${htmlFiles.length}`);

  const ldRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');

    assert.match(html, /<title>[^<]+<\/title>/i, `${rel}: missing non-empty <title>`);
    assert.match(html, /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i, `${rel}: missing meta description`);
    assert.match(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\/baileyburnsed\.dev/i, `${rel}: missing canonical URL`);
    assert.match(html, /<meta[^>]+property=["']og:image["'][^>]+content=["']https:\/\/baileyburnsed\.dev/i, `${rel}: missing og:image`);

    let match;
    let blockIndex = 0;
    while ((match = ldRegex.exec(html)) !== null) {
      blockIndex += 1;
      const rawJson = match[1].trim();
      assert.ok(rawJson.length > 0, `${rel}: empty JSON-LD block #${blockIndex}`);
      let parsed;
      try {
        parsed = JSON.parse(rawJson);
      } catch (err) {
        assert.fail(`${rel}: invalid JSON-LD block #${blockIndex}: ${err.message}`);
      }
      assert.equal(parsed['@context'], 'https://schema.org', `${rel}: JSON-LD #${blockIndex} missing @context`);
      assert.ok(parsed['@type'], `${rel}: JSON-LD #${blockIndex} missing @type`);
    }
  }
});

test('no broken internal href links across built HTML pages', () => {
  const htmlFiles = walkFiles(DIST_DIR).filter((file) => file.endsWith('.html'));
  const redirects = parseNetlifyRedirectSources();
  const broken = [];

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
      const href = match[1];
      if (href.startsWith('//')) continue;
      if (!resolveInternalHref(href, redirects)) {
        broken.push(`${rel} -> ${href}`);
      }
    }
  }

  assert.deepEqual(broken, [], `Broken internal links found:\n${broken.join('\n')}`);
});

test('service worker does not cache HTML routes (prevents stale hashed CSS regression)', () => {
  const swContent = fs.readFileSync(path.join(DIST_DIR, 'sw.js'), 'utf8');
  assert.doesNotMatch(swContent, /caches\.open\s*\(/, 'sw.js must not open/populate a cache-first bucket');
  assert.match(swContent, /registration\.unregister\s*\(/, 'sw.js should unregister legacy service workers');
});

test('github-stats.json has valid numeric stats schema', () => {
  const statsPath = path.join(ROOT, 'src/data/github-stats.json');
  assert.ok(fs.existsSync(statsPath), 'src/data/github-stats.json is missing');
  const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));

  for (const key of ['publicRepos', 'originalRepos', 'totalStars', 'followers', 'yearsOnGithub']) {
    assert.equal(typeof stats[key], 'number', `github-stats.${key} must be a number`);
    assert.ok(stats[key] > 0, `github-stats.${key} must be > 0`);
  }
});
