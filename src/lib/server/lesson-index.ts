import lessonsData from '@/generated/lessons.json';

export interface IndexedLesson {
  id: string;
  title: string;
  description: string;
  href: string;
  headings: string[];
  commands: string[];
  aliases: string[];
  summary: string;
  body: string;
}

interface LessonIndexFile {
  version: number;
  lessons: IndexedLesson[];
}

const data = lessonsData as LessonIndexFile;

export function getAllIndexedLessons(): IndexedLesson[] {
  return data.lessons;
}

export function getLessonById(id: string): IndexedLesson | null {
  return data.lessons.find((l) => l.id === id) ?? null;
}

export interface SearchHit {
  id: string;
  title: string;
  href: string;
  heading: string;
  excerpt: string;
}

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[\s,.;:!?/\\()[\]{}"'`]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .slice(0, 12);
}

/**
 * Deterministic token ranking:
 * ID/title/aliases/headings score higher than body; ties broken by ID.
 * Returns at most 3 short excerpts (docs/05-TECHNICAL.md).
 */
export function searchLessons(query: string, limit = 3): SearchHit[] {
  const safeLimit = Math.max(1, Math.min(3, Math.floor(limit)));
  const rawLower = query.toLowerCase().trim();
  const tokens = tokenize(query);
  if (!rawLower) return [];

  const scored = data.lessons
    .map((lesson) => {
      const idLow = lesson.id.toLowerCase();
      const titleLow = lesson.title.toLowerCase();
      const aliasesLow = lesson.aliases.map((a) => a.toLowerCase());
      const headingsLow = lesson.headings.map((h) => h.toLowerCase());
      const bodyLow = lesson.body.toLowerCase();

      let score = 0;
      if (idLow.includes(rawLower)) score += 10;
      if (titleLow.includes(rawLower)) score += 8;
      if (aliasesLow.some((a) => a.includes(rawLower) || rawLower.includes(a))) score += 7;
      if (headingsLow.some((h) => h.includes(rawLower))) score += 6;
      if (bodyLow.includes(rawLower)) score += 2;

      for (const tok of tokens) {
        if (idLow.includes(tok)) score += 5;
        if (titleLow.includes(tok)) score += 4;
        if (aliasesLow.some((a) => a.includes(tok))) score += 4;
        if (headingsLow.some((h) => h.includes(tok))) score += 3;
        if (bodyLow.includes(tok)) score += 1;
      }

      const matchedHeading =
        lesson.headings.find((h) => tokens.some((t) => h.toLowerCase().includes(t))) ??
        lesson.headings[0] ??
        lesson.title;

      return { lesson, score, matchedHeading };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.lesson.id.localeCompare(b.lesson.id);
    })
    .slice(0, safeLimit);

  return scored.map(({ lesson, matchedHeading }) => ({
    id: lesson.id,
    title: lesson.title,
    href: lesson.href,
    heading: matchedHeading,
    excerpt: lesson.description || lesson.summary.slice(0, 220),
  }));
}
