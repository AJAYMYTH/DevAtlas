import type { LessonId, SimulationId } from './contracts';

export interface SimulationOption {
  id: 'a' | 'b' | 'c' | 'd';
  label: string;
}

export interface SimulationScenario {
  id: SimulationId;
  category: string;
  title: string;
  prompt: string;
  context?: string;
  options: SimulationOption[];
  correctOptionId: 'a' | 'b' | 'c' | 'd';
  hint: string;
  explanation: string;
  lessonId: LessonId;
  lessonHref: string;
  lessonLabel: string;
}

export const SIMULATIONS: readonly SimulationScenario[] = [
  {
    id: 'prod-500',
    category: 'Production Engineering',
    title: 'Production API returns 500 errors',
    prompt: 'Your production API suddenly starts returning HTTP 500 errors after a deploy. What should you do first?',
    context: 'Static documentation pages still return HTTP 200. Only POST /api/chat is failing.',
    options: [
      { id: 'a', label: 'Restart the production server repeatedly until it clears.' },
      { id: 'b', label: 'Inspect sanitized logs, compare the recent deploy, and reproduce the failure (rolling back if users are blocked).' },
      { id: 'c', label: 'Rewrite the backend endpoint from scratch right away.' },
      { id: 'd', label: 'Ask an AI assistant to replace the entire API folder without reading logs.' },
    ],
    correctOptionId: 'b',
    hint: 'Separate diagnosis from guessing: gather evidence first and protect live users before rewriting code.',
    explanation: 'Checking sanitized logs and the exact failing deploy reveals root causes (like missing env vars or unhandled provider replies) without losing evidence or introducing new bugs.',
    lessonId: 'engineering/deployment',
    lessonHref: '/engineering/deployment/',
    lessonLabel: 'Decide when to roll back a broken deployment',
  },
  {
    id: 'failed-ci',
    category: 'CI/CD Pipeline',
    title: 'Failed build: lockfile mismatch',
    prompt: 'Your GitHub Actions workflow turned red at the dependency install step. What is the right fix?',
    context: 'Error: npm ci can only install packages when your package.json and package-lock.json are in sync.',
    options: [
      { id: 'a', label: 'Click "Re-run failed jobs" three times in case it is flaky.' },
      { id: 'b', label: 'Delete package-lock.json and push immediately.' },
      { id: 'c', label: 'Run npm install locally to sync package-lock.json, rerun checks, and commit both manifest and lockfile together.' },
      { id: 'd', label: 'Disable the CI workflow until after release.' },
    ],
    correctOptionId: 'c',
    hint: 'Read the first failing step carefully—lockfiles protect reproducible installs for every teammate.',
    explanation: 'Blindly rerunning hides diagnostic evidence and deleting the lockfile breaks reproducible builds. Syncing package.json and package-lock.json locally fixes the exact mismatch safely.',
    lessonId: 'engineering/ci-cd',
    lessonHref: '/engineering/ci-cd/',
    lessonLabel: 'Diagnose a failing CI/CD pipeline',
  },
  {
    id: 'branch-merge-rebase',
    category: 'Git & Collaboration',
    title: 'Shared branch: merge vs. rebase',
    prompt: 'You and a teammate are both actively pushing commits to a shared pull request branch. You need the latest commits from main. What is the safest move?',
    context: 'Rewriting history on a shared branch forces everyone else to force-pull and can lose teammates\' work.',
    options: [
      { id: 'a', label: 'Run git rebase main and git push --force onto the shared branch without warning.' },
      { id: 'b', label: 'Commit directly to main to avoid branch conflicts.' },
      { id: 'c', label: 'Use git merge main into your feature branch (or coordinate before any rebase) so shared history stays intact.' },
      { id: 'd', label: 'Delete the repository and re-upload your folder.' },
    ],
    correctOptionId: 'c',
    hint: 'Think about what happens to other people\'s local commits if you rewrite published history.',
    explanation: 'Rebasing is tidy for a solo local branch, while merging main preserves shared history safely when multiple developers are pushing to the same branch.',
    lessonId: 'git-github/branches',
    lessonHref: '/git-github/branches/',
    lessonLabel: 'Identify your change branch and base branch',
  },
  {
    id: 'ai-review',
    category: 'AI-Assisted Engineering',
    title: 'Reviewing an AI-generated validator',
    prompt: 'A coding agent wrote a GitHub URL validator that checks url.port === "" to reject custom ports, and added one test for "octocat/Hello-World". What should you ask for before merging?',
    context: 'WHATWG new URL("https://github.com:443/octocat/Hello-World").port evaluates to "" in Node.js.',
    options: [
      { id: 'a', label: 'Merge it immediately—the happy-path test passed.' },
      { id: 'b', label: 'Ask for regression tests covering invalid inputs including explicit :443 ports, foreign hosts, and encoded slashes, and reject explicit ports on the raw URL string.' },
      { id: 'c', label: 'Remove the validator completely to keep code short.' },
      { id: 'd', label: 'Disable TypeScript strict mode so future changes compile faster.' },
    ],
    correctOptionId: 'b',
    hint: 'Happy-path tests miss parser edge cases—what happens to default ports like :443?',
    explanation: 'A real browser/unit test caught this exact edge case in DevAtlas! Checking failure paths and parser quirks prevents subtle validation bypasses in AI-generated code.',
    lessonId: 'ai/coding-agents',
    lessonHref: '/ai/coding-agents/',
    lessonLabel: 'Review AI-generated code carefully',
  },
];
