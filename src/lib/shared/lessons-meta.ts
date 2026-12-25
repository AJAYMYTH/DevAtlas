import type { Language, LessonId } from './contracts';

export interface LessonMeta {
  id: LessonId;
  title: string;
  href: string;
  task: string;
}

export const STARTER_LESSONS: readonly LessonMeta[] = [
  {
    id: 'mindset/problem-solving',
    title: 'Turn a vague bug report into clear steps',
    href: '/mindset/problem-solving/',
    task: 'Separate expected behavior, observed behavior, and reproduction.',
  },
  {
    id: 'developer-tools/terminal',
    title: 'Locate a README and check your working directory',
    href: '/developer-tools/terminal/',
    task: 'Locate README.md and explain pwd, ls, and cd.',
  },
  {
    id: 'git-github/branches',
    title: 'Identify your change branch and base branch',
    href: '/git-github/branches/',
    task: 'Identify the change branch and intended base branch from a diagram.',
  },
  {
    id: 'open-source/contributing',
    title: 'Find the contribution policy and check issue scope',
    href: '/open-source/contributing/',
    task: 'Find CONTRIBUTING.md and confirm issue scope.',
  },
  {
    id: 'git-github/pull-requests',
    title: 'Write your first pull request',
    href: '/git-github/pull-requests/',
    task: 'Explain what changed, why it matters, and how you checked it.',
  },
  {
    id: 'git-github/reviews',
    title: 'Respond to a reviewer requesting evidence',
    href: '/git-github/reviews/',
    task: 'Reply honestly to a review question and revise your draft.',
  },
];

export const LESSON_MAP: Record<LessonId, LessonMeta> = Object.fromEntries(
  STARTER_LESSONS.map((l) => [l.id, l])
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
