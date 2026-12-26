import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const docsDir = path.join(rootDir, 'src', 'content', 'docs');
const outDir = path.join(rootDir, 'src', 'generated');
const outFile = path.join(outDir, 'lessons.json');

/**
 * Approved V1 multilingual glossary aliases for case-insensitive matching.
 * Keeps technical terms exact while matching Kannada and Hindi questions.
 */
const LESSON_ALIASES = {
  'mindset/problem-solving': [
    'bug report',
    'reproduction',
    'expected behavior',
    'observed behavior',
    'ಸಮಸ್ಯೆ',
    'ಬಗ್',
    'समस्या',
    'बग',
  ],
  'developer-tools/terminal': [
    'pwd',
    'ls',
    'cd',
    'working directory',
    'terminal',
    'readme',
    'ಟರ್ಮಿನಲ್',
    'ಫೋಲ್ಡರ್',
    'टर्मिनल',
    'डायरेक्टरी',
  ],
  'git-github/branches': [
    'branch',
    'base branch',
    'feature branch',
    'head',
    'git switch',
    'git branch',
    'ಬ್ರಾಂಚ್',
    'ಶಾಖೆ',
    'ब्रांच',
    'शाखा',
  ],
  'open-source/contributing': [
    'contributing',
    'issue',
    'scope',
    'maintainer',
    'upstream',
    'fork',
    'ಕೊಡುಗೆ',
    'ನಿಯಮ',
    'योगदान',
    'नियम',
  ],
  'git-github/pull-requests': [
    'pull request',
    'pr',
    'diff',
    'commit',
    'verification',
    'check',
    'ಪುಲ್ ರಿಕ್ವೆಸ್ಟ್',
    'ಪರಿಶೀಲನೆ',
    'पुल रिक्वेस्ट',
    'जांच',
  ],
  'git-github/reviews': [
    'review',
    'reviewer',
    'feedback',
    'ci',
    'test',
    'revise',
    'ರಿವ್ಯೂ',
    'ಪ್ರತಿಕ್ರಿಯೆ',
    'रिव्यू',
    'समीक्षा',
  ],
  'mindset/debugging': ['debugging', 'minimal reproduction', 'error', 'ಡಿಬಗ್', 'डिबगिंग'],
  'mindset/reading-docs': ['documentation', 'version', 'prerequisites', 'ದಾಖಲೆ', 'डॉक्यूमेंटेशन'],
  'developer-tools/linux': ['linux', 'permission', 'path', 'sudo', 'chmod', 'ಲಿನಕ್ಸ್', 'लिनक्स'],
  'developer-tools/editors': ['breakpoint', 'debugger', 'vs code', 'ide', 'ಬ್ರೇಕ್‌ಪಾಯಿಂಟ್', 'ब्रेकपॉइंट'],
  'developer-tools/packages': ['lockfile', 'npm ci', 'package.json', 'lock', 'ಪ್ಯಾಕೇಜ್', 'पैकेज'],
  'git-github/basics': ['working tree', 'index', 'staging', 'commit', 'git status', 'ಕಮಿಟ್', 'कमिट'],
  'open-source/discovery': ['maintenance', 'repository', 'discover', 'ರೆಪೊಸಿಟರಿ', 'रिपॉज़िटरी'],
  'open-source/maintaining': ['maintainer', 'license', 'contributing', 'release', 'ಮೇಂಟೇನರ್', 'मेंटेनर'],
  'technology-stacks/architecture': ['stack', 'architecture', 'database', 'redis', 'vercel', 'ಆರ್ಕಿಟೆಕ್ಚರ್', 'आर्किटेक्चर'],
  'engineering/testing': ['unit test', 'regression', 'vitest', 'ಟೆಸ್ಟ್', 'टेस्टिंग'],
  'engineering/ci-cd': ['ci/cd', 'github actions', 'pipeline', 'failed build', 'ಪೈಪ್‌ಲೈನ್', 'पाइपलाइन'],
  'engineering/deployment': ['deployment', 'rollback', '500', 'production', 'ಡಿಪ್ಲಾಯ್‌ಮೆಂಟ್', 'डिप्लॉयमेंट'],
  'ai/coding-agents': ['coding agent', 'ai review', 'diff', 'hallucination', 'ಏಜೆಂಟ್', 'एजेंट'],
  'ai/mcp': ['mcp', 'model context protocol', 'tool call', 'read-only', 'ಟೂಲ್', 'टूल'],
};

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw };
  }
  const [, fm, body] = match;
  const data = {};
  for (const line of fm.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim();
    let val = kv[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    data[key] = val;
  }
  return { data, body };
}

function stripMarkdownToPlainText(md) {
  return md
    // Preserve code blocks as plain indented lines without backtick fences
    .replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => `\n${code.trim()}\n`)
    // Convert links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove HTML tags if any
    .replace(/<[^>]+>/g, '')
    // Remove headings markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove emphasis markers
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
    // Collapse whitespace
    .replace(/\r?\n{3,}/g, '\n\n')
    .trim();
}

function extractHeadings(md) {
  const headings = [];
  let inFence = false;
  for (const line of md.split(/\r?\n/)) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^#{2,4}\s+(.+)$/);
    if (match) {
      headings.push(match[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim());
    }
  }
  return headings;
}

function extractCommands(md) {
  const commands = new Set();
  for (const match of md.matchAll(/`([^`\n]{2,80})`/g)) {
    const token = match[1].trim();
    if (
      /^(git\s|pwd$|ls\b|cd\s|cat\s|README|CONTRIBUTING|examples\/)/.test(token)
    ) {
      commands.add(token);
    }
  }
  return [...commands].slice(0, 12);
}

async function walkMarkdownFiles(dir, base = '') {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    throw err;
  }
  const results = [];
  for (const entry of entries) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkMarkdownFiles(full, rel)));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push({ rel, full });
    }
  }
  return results;
}

async function build() {
  const files = await walkMarkdownFiles(docsDir);
  const lessons = [];

  for (const file of files) {
    const id = file.rel.replace(/\.md$/, '').replace(/\\/g, '/');
    if (id === 'index') continue;

    const raw = await fs.readFile(file.full, 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const title = data.title || id;
    const description = data.description || '';
    const headings = extractHeadings(body);
    const plain = stripMarkdownToPlainText(body);
    const summary = plain.slice(0, 1450);
    const commands = extractCommands(body);
    const aliases = LESSON_ALIASES[id] || [];

    lessons.push({
      id,
      title,
      description,
      href: `/${id}/`,
      headings,
      commands,
      aliases,
      summary,
      body: plain.slice(0, 2400),
    });
  }

  lessons.sort((a, b) => a.id.localeCompare(b.id));

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, JSON.stringify({ version: 1, lessons }, null, 2) + '\n', 'utf8');
  console.log(`Built lesson index: ${lessons.length} lesson(s) -> src/generated/lessons.json`);
}

build().catch((err) => {
  console.error('Failed to build lesson index:', err);
  process.exit(1);
});
