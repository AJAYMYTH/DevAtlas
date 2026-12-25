import type { RepositoryResponse } from './contracts';

export type CheckId = 'change' | 'impact' | 'verification';
export type OptionKey = 'a' | 'b' | 'c';
export type PanelKey = 'diff' | 'tree';

export interface PracticeCheck {
  id: CheckId;
  label: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  requiresOpened?: PanelKey[];
  hint: string;
}

export interface PracticeFixture {
  id: 'first-pr';
  revision: number;
  source: string;
  issue: {
    number: number;
    title: string;
  };
  tree: string[];
  guide: string;
  diff: string;
  checks: PracticeCheck[];
}

export const FIRST_PR_FIXTURE: PracticeFixture = {
  id: 'first-pr',
  revision: 1,
  source: 'fictional sample',
  issue: {
    number: 17,
    title: 'The getting-started example points to a missing file',
  },
  tree: ['README.md', 'CONTRIBUTING.md', 'examples/hello.py'],
  guide: 'Explain the user impact and say what you checked. Keep each change focused.',
  diff: '--- a/README.md\n+++ b/README.md\n@@ -1 +1 @@\n-Open examples/start.py to see a greeting.\n+Open examples/hello.py to see a greeting.',
  checks: [
    {
      id: 'change',
      label: 'Which path changed?',
      options: {
        a: 'hello.py to start.py',
        b: 'examples/start.py to examples/hello.py',
        c: 'README.md to README.txt',
      },
      answer: 'b',
      hint: 'Compare the removed (-) and added (+) lines in the diff.',
    },
    {
      id: 'impact',
      label: 'Who benefits and why?',
      options: {
        a: 'New users can locate the example',
        b: 'Maintainers get faster CI',
        c: 'The Python runtime becomes faster',
      },
      answer: 'a',
      hint: 'Imagine following the original README as a first-time user.',
    },
    {
      id: 'verification',
      label: 'What did you verify?',
      options: {
        a: "I haven't checked yet",
        b: 'I ran all tests',
        c: 'I compared the diff with the tree',
      },
      answer: 'c',
      requiresOpened: ['diff', 'tree'],
      hint: 'Open both the diff and the file tree, then verify whether the new path exists.',
    },
  ],
};

export const EXAMPLE_WEAK_DRAFT = {
  title: 'Fixed docs.',
  body: 'Updated the readme file.',
};

export const EXAMPLE_STRONG_DRAFT = {
  title: 'Update README example path to examples/hello.py',
  body: 'The getting-started README pointed beginners to examples/start.py, which does not exist. Updating it to examples/hello.py lets new users find the greeting script. I compared the updated path with the repository file tree.',
};

export interface PracticeSubmission {
  title: string;
  body: string;
  answers: Partial<Record<CheckId, OptionKey>>;
  opened: Record<PanelKey, boolean>;
}

export interface CheckEvaluation {
  id: CheckId;
  label: string;
  selected: OptionKey | null;
  passed: boolean;
  blockedReason: string | null;
  hint: string | null;
}

export interface PracticeEvaluation {
  revision: number;
  titlePresent: boolean;
  bodyPresent: boolean;
  score: number;
  total: number;
  passed: boolean;
  checks: CheckEvaluation[];
  firstMissingHint: string | null;
  missingFields: string[];
}

export function evaluateFirstPr(
  submission: PracticeSubmission,
  fixture: PracticeFixture = FIRST_PR_FIXTURE
): PracticeEvaluation {
  const titlePresent = submission.title.trim().length > 0;
  const bodyPresent = submission.body.trim().length > 0;
  const missingFields: string[] = [];

  if (!titlePresent) missingFields.push('PR title');
  if (!bodyPresent) missingFields.push('PR explanation');

  let score = 0;
  let firstMissingHint: string | null = null;

  const checks: CheckEvaluation[] = fixture.checks.map((check) => {
    const selected = submission.answers[check.id] ?? null;
    const missingPanels = (check.requiresOpened ?? []).filter((p) => !submission.opened[p]);
    let blockedReason: string | null = null;

    if (missingPanels.length > 0 && selected === check.answer) {
      blockedReason = `Open the ${missingPanels.join(' and ')} view(s) before claiming this check.`;
    }

    const passed = selected === check.answer && missingPanels.length === 0;
    if (passed) {
      score += 1;
    } else if (!firstMissingHint) {
      firstMissingHint = blockedReason ?? check.hint;
    }

    return {
      id: check.id,
      label: check.label,
      selected,
      passed,
      blockedReason,
      hint: passed ? null : (blockedReason ?? check.hint),
    };
  });

  if (!firstMissingHint && missingFields.length > 0) {
    firstMissingHint = `Add a non-empty ${missingFields.join(' and ')}.`;
  }

  return {
    revision: fixture.revision,
    titlePresent,
    bodyPresent,
    score,
    total: fixture.checks.length,
    passed: score === fixture.checks.length && titlePresent && bodyPresent,
    checks,
    firstMissingHint,
    missingFields,
  };
}

export function formatPrMarkdown(
  title: string,
  body: string,
  evaluation: PracticeEvaluation
): string {
  const verifiedLine = evaluation.checks.find((c) => c.id === 'verification')?.passed
    ? '- Manual check: compared the diff with the repository file tree (`examples/hello.py` exists).'
    : '- Verification: pending manual check.';

  return [
    `## ${title.trim() || '(Untitled PR)'}`,
    '',
    body.trim() || '(Add your explanation)',
    '',
    '### Verification',
    verifiedLine,
    '',
    '---',
    '_Local DevAtlas practice draft (Issue #17 fictional sample). No GitHub PR was created._',
  ].join('\n');
}

export const SAMPLE_REPOSITORY: RepositoryResponse = {
  owner: 'sample',
  name: 'greeting',
  defaultBranch: 'main',
  description: 'Fictional DevAtlas practice repository for Issue 17.',
  rootNames: ['README.md', 'CONTRIBUTING.md', 'examples/hello.py'],
  sources: [
    {
      path: 'README.md',
      href: 'https://github.com/octocat/Hello-World/blob/master/README',
      excerpt: 'Open examples/start.py to see a greeting. (Sample fixture for Issue 17 — not a live GitHub fetch.)',
    },
    {
      path: 'CONTRIBUTING.md',
      href: 'https://github.com/octocat/Hello-World',
      excerpt: 'Explain the user impact and say what you checked. Keep each change focused.',
    },
  ],
  warnings: [
    'This is a bundled fictional sample fixture, not live GitHub data. Source links above are illustrative placeholders.',
  ],
  fetchedAt: '2026-12-25T06:00:00Z',
  sample: true,
};
