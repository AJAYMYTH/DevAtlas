import { z } from 'zod';

export const LanguageSchema = z.enum(['en-IN', 'kn-IN', 'hi-IN']);
export type Language = z.infer<typeof LanguageSchema>;

export const MentorModeSchema = z.enum(['explain', 'hint', 'review']);
export type MentorMode = z.infer<typeof MentorModeSchema>;

export const PUBLISHED_LESSON_IDS = [
  'mindset/problem-solving',
  'mindset/debugging',
  'mindset/reading-docs',
  'developer-tools/terminal',
  'developer-tools/linux',
  'developer-tools/editors',
  'developer-tools/packages',
  'git-github/basics',
  'git-github/branches',
  'git-github/pull-requests',
  'git-github/reviews',
  'open-source/discovery',
  'open-source/contributing',
  'open-source/maintaining',
  'technology-stacks/architecture',
  'engineering/testing',
  'engineering/ci-cd',
  'engineering/deployment',
  'ai/coding-agents',
  'ai/mcp',
] as const;

export const SIMULATION_IDS = [
  'prod-500',
  'failed-ci',
  'branch-merge-rebase',
  'ai-review',
] as const;

export const SimulationIdSchema = z.enum(SIMULATION_IDS);
export type SimulationId = z.infer<typeof SimulationIdSchema>;

export const LessonIdSchema = z.enum(PUBLISHED_LESSON_IDS);
export type LessonId = z.infer<typeof LessonIdSchema>;

export const RepoSlugSchema = z
  .string()
  .trim()
  .min(3)
  .max(140)
  .regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}$/, {
    message: 'Use a public owner/repo pair.',
  });

export const ReviewDraftSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(1200),
    consentToShareDraft: z.literal(true),
  })
  .strict();

export const ChatRequestSchema = z
  .object({
    message: z.string().trim().min(1, 'Enter a question.').max(2000, 'Keep questions under 2,000 characters.'),
    language: LanguageSchema,
    lessonId: LessonIdSchema,
    mode: MentorModeSchema,
    repo: RepoSlugSchema.optional(),
    consentToShareRepo: z.boolean().optional(),
    review: ReviewDraftSchema.optional(),
  })
  .strict();
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export const SourceLinkSchema = z
  .object({
    label: z.string().min(1).max(160),
    href: z.string().min(1).max(500),
  })
  .strict();
export type SourceLink = z.infer<typeof SourceLinkSchema>;

export const ToolLogEntrySchema = z
  .object({
    name: z.enum(['get_lesson', 'search_docs', 'get_repository_info']),
    ok: z.boolean(),
    durationMs: z.number().nonnegative(),
  })
  .strict();
export type ToolLogEntry = z.infer<typeof ToolLogEntrySchema>;

export const ChatResponseSchema = z
  .object({
    answer: z.string().min(1).max(4000),
    followUp: z.string().min(1).max(600),
    sources: z.array(SourceLinkSchema).max(6),
    toolsUsed: z.array(z.string()).max(4),
    mode: MentorModeSchema.optional(),
    simulated: z.boolean().optional(),
    toolSelection: z.enum(['mcp-deterministic', 'mcp-model', 'local-fallback']).optional(),
    toolLog: z.array(ToolLogEntrySchema).max(4).optional(),
  })
  .strict();
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

export const TranscribeResponseSchema = z
  .object({
    transcript: z.string().max(4000),
    simulated: z.boolean().optional(),
  })
  .strict();
export type TranscribeResponse = z.infer<typeof TranscribeResponseSchema>;

export const SpeechRequestSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(1, 'Provide text to read aloud.')
      .max(500, 'Keep spoken text under 500 characters.')
      .refine((v) => !v.includes('```'), 'Remove code blocks before speaking.')
      .refine((v) => !/https?:\/\//i.test(v), 'Remove raw URLs before speaking.'),
    language: LanguageSchema,
  })
  .strict();
export type SpeechRequest = z.infer<typeof SpeechRequestSchema>;

export const SpeechResponseSchema = z
  .object({
    mime: z.literal('audio/mpeg'),
    audioBase64: z.string().min(1),
    simulated: z.boolean().optional(),
  })
  .strict();
export type SpeechResponse = z.infer<typeof SpeechResponseSchema>;

export const RepositoryRequestSchema = z
  .object({
    repo: z.string().trim().min(1, 'Enter a GitHub repository URL or owner/repo.').max(240),
  })
  .strict();
export type RepositoryRequest = z.infer<typeof RepositoryRequestSchema>;

export const RepositorySourceSchema = z
  .object({
    path: z.string().min(1).max(200),
    href: z.url().max(500),
    excerpt: z.string().max(3000),
  })
  .strict();
export type RepositorySource = z.infer<typeof RepositorySourceSchema>;

export const RepositoryResponseSchema = z
  .object({
    owner: z.string().min(1).max(40),
    name: z.string().min(1).max(100),
    defaultBranch: z.string().min(1).max(120),
    description: z.string().max(400).nullable(),
    rootNames: z.array(z.string().max(120)).max(40),
    sources: z.array(RepositorySourceSchema).max(4),
    warnings: z.array(z.string().max(240)).max(10),
    fetchedAt: z.string().min(1),
    sample: z.boolean().optional(),
  })
  .strict();
export type RepositoryResponse = z.infer<typeof RepositoryResponseSchema>;

export const ApiErrorCodeSchema = z.enum([
  'INVALID_INPUT',
  'UNSUPPORTED_MEDIA',
  'ORIGIN_DENIED',
  'NOT_FOUND',
  'TOO_LARGE',
  'QUOTA',
  'BAD_PROVIDER_REPLY',
  'TIMEOUT',
  'UNAVAILABLE',
  'METHOD_NOT_ALLOWED',
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: ApiErrorCodeSchema,
        message: z.string().min(1).max(300),
        retryable: z.boolean(),
      })
      .strict(),
    requestId: z.string().min(1).max(80),
  })
  .strict();
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export const PracticeResultSchema = z
  .object({
    revision: z.number().int().positive(),
    best: z.number().int().min(0).max(3),
    passed: z.boolean(),
  })
  .strict();

export const ProgressStateSchema = z
  .object({
    version: z.literal(1),
    completed: z.array(LessonIdSchema),
    practice: z
      .object({
        'first-pr': PracticeResultSchema.optional(),
      })
      .strict(),
    simulations: z.array(SimulationIdSchema).optional(),
    updatedAt: z.string().min(1),
  })
  .strict();
export type ProgressState = z.infer<typeof ProgressStateSchema>;
