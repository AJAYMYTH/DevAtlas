/**
 * Offline verification of the built Astro + Vercel output (T01, T12, T13, T15).
 * Checks internal links, single <h1> per page, placeholder text, secret leakage,
 * and dynamic API route separation.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const clientDir = path.join(root, 'dist', 'client');
const vercelFunctionsDir = path.join(root, '.vercel', 'output', 'functions');

if (!fs.existsSync(clientDir)) {
  console.error('FAIL: dist/client/ not found. Run `npm run build` first.');
  process.exit(1);
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const allFiles = walkFiles(clientDir);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const errors = [];

// 1. Confirm no API routes were prerendered as static HTML
const apiHtml = htmlFiles.filter((f) => path.relative(clientDir, f).startsWith(`api${path.sep}`));
if (apiHtml.length > 0) {
  errors.push(`Static HTML generated under api/: ${apiHtml.join(', ')}`);
}

// 2. Confirm dynamic Vercel output exists when built with @astrojs/vercel
if (!fs.existsSync(vercelFunctionsDir)) {
  errors.push('Missing .vercel/output/functions/ directory (expected dynamic API bundle).');
}

// 3. Scan text assets for accidental secret env var names or key prefixes
const textFiles = allFiles.filter((f) => /\.(html|js|mjs|css|json)$/i.test(f));
for (const file of textFiles) {
  const rel = path.relative(clientDir, file);
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('SARVAM_API_KEY') || content.includes('DEVATLAS_TEST_FIXTURE')) {
    errors.push(`Server env var name found in client asset: ${rel}`);
  }
  if (/\bsk_[A-Za-z0-9]{16,}/.test(content)) {
    errors.push(`Possible API key pattern found in client asset: ${rel}`);
  }
}

// 4. Inspect every HTML page for single <h1>, placeholders, and broken internal links
const hrefPattern = /href="(\/[^"#?]*)(?:[?#][^"]*)?"/g;
const placeholderPattern = /\[TODO\]|lorem ipsum|coming soon/i;
let linksChecked = 0;

for (const file of htmlFiles) {
  const rel = path.relative(clientDir, file);
  const rawHtml = fs.readFileSync(file, 'utf8');
  // Strip <script> and <style> blocks before counting headings or checking placeholders
  const visibleHtml = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const h1Matches = visibleHtml.match(/<h1(?:\s[^>]*)?>/gi) ?? [];
  if (h1Matches.length !== 1) {
    errors.push(`Expected exactly 1 <h1> in ${rel}, found ${h1Matches.length}`);
  }

  const textOnly = visibleHtml.replace(/<[^>]+>/g, ' ');
  if (rel !== '404.html' && placeholderPattern.test(textOnly)) {
    errors.push(`Placeholder text found in ${rel}`);
  }

  let match;
  hrefPattern.lastIndex = 0;
  while ((match = hrefPattern.exec(visibleHtml)) !== null) {
    const href = match[1];
    if (!href || href.startsWith('//') || href.startsWith('/api/')) continue;
    linksChecked += 1;

    const clean = href.replace(/^\/+/, '');
    const candidateExact = path.join(clientDir, clean);
    const candidateIndex = path.join(clientDir, clean, 'index.html');
    const candidateHtml = path.join(clientDir, `${clean}.html`);
    if (
      !fs.existsSync(candidateExact) &&
      !fs.existsSync(candidateIndex) &&
      !fs.existsSync(candidateHtml)
    ) {
      errors.push(`Broken internal link "${href}" in ${rel}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Build verification FAILED (${errors.length} issue(s)):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Build verification passed: ${htmlFiles.length} HTML files, ${linksChecked} internal links checked, 0 broken links, 0 duplicate <h1>, 0 placeholders, 0 leaked env names.`
);
