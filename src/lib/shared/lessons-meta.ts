import type { Language, LessonId } from './contracts';

export type ModuleKey =
  | 'mindset'
  | 'tools'
  | 'git'
  | 'open-source'
  | 'engineering'
  | 'ai';

export interface LessonMeta {
  id: LessonId;
  module: ModuleKey;
  title: string;
  href: string;
  task: string;
  starter?: boolean;
}

export const MODULE_LABELS: Record<ModuleKey, string> = {
  mindset: 'Developer Mindset',
  tools: 'Developer Tools',
  git: 'Git & GitHub',
  'open-source': 'Open Source',
  engineering: 'Stacks & Engineering',
  ai: 'AI & MCP Engineering',
};

export const ALL_LESSONS: readonly LessonMeta[] = [
  // Module 1: Developer Mindset
  {
    id: 'mindset/problem-solving',
    module: 'mindset',
    title: 'Turn a vague bug report into clear steps',
    href: '/mindset/problem-solving/',
    task: 'Separate expected behavior, observed behavior, and reproduction.',
    starter: true,
  },
  {
    id: 'mindset/debugging',
    module: 'mindset',
    title: 'Reproduce a bug with the smallest example',
    href: '/mindset/debugging/',
    task: 'Trim unrelated code until one tiny example reliably fails.',
  },
  {
    id: 'mindset/reading-docs',
    module: 'mindset',
    title: 'Read technical documentation efficiently',
    href: '/mindset/reading-docs/',
    task: 'Check version, prerequisites, and minimal quickstart examples first.',
  },

  // Module 2: Developer Tools
  {
    id: 'developer-tools/terminal',
    module: 'tools',
    title: 'Locate a README and check your working directory',
    href: '/developer-tools/terminal/',
    task: 'Locate README.md and explain pwd, ls, and cd.',
    starter: true,
  },
  {
    id: 'developer-tools/linux',
    module: 'tools',
    title: 'Handle Linux paths and permissions safely',
    href: '/developer-tools/linux/',
    task: 'Inspect PATH and ownership before escalating privileges.',
  },
  {
    id: 'developer-tools/editors',
    module: 'tools',
    title: 'Debug code with breakpoints in your editor',
    href: '/developer-tools/editors/',
    task: 'Pause execution and inspect live variable state.',
  },
  {
    id: 'developer-tools/packages',
    module: 'tools',
    title: 'Understand package managers and lockfiles',
    href: '/developer-tools/packages/',
    task: 'Explain lockfiles and pick npm ci for reproducible installs.',
  },

  // Module 3: Git & GitHub
  {
    id: 'git-github/basics',
    module: 'git',
    title: 'Distinguish working tree, staging index, and commits',
    href: '/git-github/basics/',
    task: 'Review changes safely before committing so secrets stay untracked.',
  },
  {
    id: 'git-github/branches',
    module: 'git',
    title: 'Identify your change branch and base branch',
    href: '/git-github/branches/',
    task: 'Identify the change branch and intended base branch from a diagram.',
    starter: true,
  },
  {
    id: 'git-github/pull-requests',
    module: 'git',
    title: 'Write your first pull request',
    href: '/git-github/pull-requests/',
    task: 'Explain what changed, why it matters, and how you checked it.',
    starter: true,
  },
  {
    id: 'git-github/reviews',
    module: 'git',
    title: 'Respond to a reviewer requesting evidence',
    href: '/git-github/reviews/',
    task: 'Reply honestly to a review question and revise your draft.',
    starter: true,
  },

  // Module 4: Open Source
  {
    id: 'open-source/discovery',
    module: 'open-source',
    title: 'Evaluate an open-source repository before contributing',
    href: '/open-source/discovery/',
    task: 'Check maintenance signals, docs, and scoped issues.',
  },
  {
    id: 'open-source/contributing',
    module: 'open-source',
    title: 'Find the contribution policy and check issue scope',
    href: '/open-source/contributing/',
    task: 'Find CONTRIBUTING.md and confirm issue scope.',
    starter: true,
  },
  {
    id: 'open-source/maintaining',
    module: 'open-source',
    title: 'Maintain a small open-source project',
    href: '/open-source/maintaining/',
    task: 'Draft README, CONTRIBUTING, license, and release basics.',
  },

  // Module 5: Tech Stacks & Engineering
  {
    id: 'technology-stacks/architecture',
    module: 'engineering',
    title: 'Choose a technology stack with trade-offs',
    href: '/technology-stacks/architecture/',
    task: 'Match static sites, APIs, databases, caches, and deploy targets to needs.',
  },
  {
    id: 'engineering/testing',
    module: 'engineering',
    title: 'Write focused regression tests',
    href: '/engineering/testing/',
    task: 'Turn real bugs and edge cases into fast offline tests.',
  },
  {
    id: 'engineering/ci-cd',
    module: 'engineering',
    title: 'Diagnose a failing CI/CD pipeline',
    href: '/engineering/ci-cd/',
    task: 'Locate the first failing step instead of blindly rerunning jobs.',
  },
  {
    id: 'engineering/deployment',
    module: 'engineering',
    title: 'Decide when to roll back a broken deployment',
    href: '/engineering/deployment/',
    task: 'Mitigate live impact first, then inspect sanitized logs.',
  },

  // Module 6: AI & MCP Engineering
  {
    id: 'ai/coding-agents',
    module: 'ai',
    title: 'Review AI-generated code carefully',
    href: '/ai/coding-agents/',
    task: 'Verify diffs, edge cases, secrets, and one missing test.',
  },
  {
    id: 'ai/mcp',
    module: 'ai',
    title: 'Trace a read-only MCP tool call',
    href: '/ai/mcp/',
    task: 'Follow one request from model to allowlisted read-only tool and back.',
  },
];

// Keep the 6 starter lessons prominently ordered for the flagship PR journey
export const STARTER_LESSONS: readonly LessonMeta[] = [
  'mindset/problem-solving',
  'developer-tools/terminal',
  'git-github/branches',
  'open-source/contributing',
  'git-github/pull-requests',
  'git-github/reviews',
].map((id) => ALL_LESSONS.find((l) => l.id === id)!);

export const LESSON_MAP: Record<LessonId, LessonMeta> = Object.fromEntries(
  ALL_LESSONS.map((l) => [l.id, l])
) as Record<LessonId, LessonMeta>;

export const LANGUAGE_LABELS: Record<Language, string> = {
  'en-IN': 'English',
  'kn-IN': 'ಕನ್ನಡ (Kannada)',
  'hi-IN': 'हिन्दी (Hindi)',
};

export const LANGUAGE_HTML_ATTR: Record<Language, string> = {
  'en-IN': 'en',
  'kn-IN': 'kn-IN',
  'hi-IN': 'hi-IN',
};
