import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'src', 'generated', 'lessons.json');
const docsDir = path.join(rootDir, 'src', 'content', 'docs');

const REQUIRED_STARRED_IDS = [
  'mindset/problem-solving',
  'developer-tools/terminal',
  'git-github/branches',
  'open-source/contributing',
  'git-github/pull-requests',
  'git-github/reviews',
];

async function validate() {
  const raw = await fs.readFile(indexPath, 'utf8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed.lessons)) {
    throw new Error('lessons.json must contain a lessons array.');
  }

  const seen = new Set();
  const errors = [];

  for (const lesson of parsed.lessons) {
    if (!lesson.id || seen.has(lesson.id)) {
      errors.push(`Duplicate or missing lesson ID: ${lesson.id}`);
    }
    seen.add(lesson.id);

    if (!lesson.title || lesson.title === lesson.id) {
      errors.push(`Lesson ${lesson.id} is missing a frontmatter title.`);
    }
    if (!lesson.description || lesson.description.length < 15) {
      errors.push(`Lesson ${lesson.id} needs a clear frontmatter description.`);
    }
    if (!lesson.href || !lesson.href.startsWith('/') || !lesson.href.endsWith('/')) {
      errors.push(`Lesson ${lesson.id} has invalid href: ${lesson.href}`);
    }
    if (!lesson.summary || lesson.summary.length < 150) {
      errors.push(`Lesson ${lesson.id} content looks too short to be complete.`);
    }
    if (/\[TODO\]|lorem ipsum|coming soon/i.test(lesson.body)) {
      errors.push(`Lesson ${lesson.id} contains placeholder text.`);
    }
  }

  // Ensure every starred lesson exists when validating M2+; warn only if only M1 lesson exists
  const missingStarred = REQUIRED_STARRED_IDS.filter((id) => !seen.has(id));
  const strictAllSix = process.argv.includes('--all-six');

  if (strictAllSix && missingStarred.length > 0) {
    errors.push(`Missing required starter lessons: ${missingStarred.join(', ')}`);
  } else if (missingStarred.length > 0 && parsed.lessons.length >= 2) {
    errors.push(`Partial starter set; missing: ${missingStarred.join(', ')}`);
  }

  // Check for executable MDX files sneaking into docs
  async function checkDir(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await checkDir(full);
      else if (entry.name.endsWith('.mdx')) {
        errors.push(`Unexpected .mdx file in docs (keep lessons plain .md): ${path.relative(rootDir, full)}`);
      }
    }
  }
  await checkDir(docsDir);

  if (errors.length > 0) {
    console.error('Content validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  console.log(
    `Content validation passed: ${parsed.lessons.length} published lesson(s)` +
      (missingStarred.length ? ` (pending: ${missingStarred.length})` : ' (all 6 starter lessons complete)')
  );
}

validate().catch((err) => {
  console.error('Validation error:', err);
  process.exit(1);
});
