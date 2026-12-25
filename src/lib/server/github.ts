import type { RepositoryResponse, RepositorySource } from '@/lib/shared/contracts';
import { normalizeGitHubRepo } from '@/lib/shared/repo';

const GITHUB_API_ORIGIN = 'https://api.github.com';
const USER_AGENT = 'DevAtlas-Learning-Site/0.1 (read-only public docs reader)';
const MAX_RESPONSE_BYTES = 200_000;
const MAX_TOTAL_EXCERPT_CHARS = 3000;
const CACHE_TTL_MS = 5 * 60 * 1000;

export class GitHubFetchError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: 'INVALID_INPUT' | 'NOT_FOUND' | 'QUOTA' | 'BAD_PROVIDER_REPLY' | 'TIMEOUT',
    message: string,
    public readonly retryable = false
  ) {
    super(message);
  }
}

interface CacheEntry {
  expiresAt: number;
  data: RepositoryResponse;
}

const repoCache = new Map<string, CacheEntry>();

export function clearGitHubCache(): void {
  repoCache.clear();
}

/**
 * Strips raw HTML tags, remote image tags, and control characters from untrusted
 * repository README/CONTRIBUTING excerpts so only plain text is returned.
 */
export function sanitizeExcerpt(raw: string, maxChars: number): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r?\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxChars);
}

async function fetchGitHubJson(
  fetchImpl: typeof fetch,
  path: string,
  signal: AbortSignal
): Promise<{ status: number; ok: boolean; data: unknown }> {
  const url = new URL(path, GITHUB_API_ORIGIN);
  if (url.origin !== GITHUB_API_ORIGIN) {
    throw new GitHubFetchError(400, 'INVALID_INPUT', 'Blocked unexpected repository host.');
  }

  const res = await fetchImpl(url.toString(), {
    method: 'GET',
    redirect: 'manual',
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': USER_AGENT,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  // Never follow redirects off api.github.com
  if (res.status >= 300 && res.status < 400) {
    throw new GitHubFetchError(502, 'BAD_PROVIDER_REPLY', 'GitHub redirected unexpectedly.');
  }

  if (res.status === 404) {
    return { status: 404, ok: false, data: null };
  }

  if (res.status === 403 || res.status === 429) {
    throw new GitHubFetchError(
      429,
      'QUOTA',
      'GitHub public API rate limit reached. Try the bundled sample or retry later.',
      true
    );
  }

  if (!res.ok) {
    throw new GitHubFetchError(502, 'BAD_PROVIDER_REPLY', 'Could not read this public repository.');
  }

  const text = await res.text();
  if (text.length > MAX_RESPONSE_BYTES) {
    throw new GitHubFetchError(502, 'BAD_PROVIDER_REPLY', 'Repository response exceeded size limit.');
  }

  try {
    return { status: res.status, ok: true, data: JSON.parse(text) as unknown };
  } catch {
    throw new GitHubFetchError(502, 'BAD_PROVIDER_REPLY', 'Invalid JSON received from GitHub.');
  }
}

function decodeGitHubBase64Text(encoded: string): string | null {
  try {
    const cleaned = encoded.replace(/\s+/g, '');
    const bytes = Buffer.from(cleaned, 'base64');
    // Reject obvious binary payloads containing null bytes
    if (bytes.includes(0)) return null;
    return bytes.toString('utf8');
  } catch {
    return null;
  }
}

function isSafeGitHubHtmlUrl(candidate: unknown, owner: string, repo: string): string | null {
  if (typeof candidate !== 'string') return null;
  try {
    const u = new URL(candidate);
    if (u.protocol !== 'https:' || u.hostname !== 'github.com') return null;
    if (!u.pathname.startsWith(`/${owner}/${repo}`)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function fetchPublicRepositoryInfo(
  rawRepoInput: string,
  options: { fetchImpl?: typeof fetch; timeoutMs?: number; skipCache?: boolean } = {}
): Promise<RepositoryResponse> {
  const normalized = normalizeGitHubRepo(rawRepoInput);
  if (!normalized) {
    throw new GitHubFetchError(
      400,
      'INVALID_INPUT',
      'Enter a public GitHub owner/repo pair or https://github.com/owner/repo URL.'
    );
  }

  const cacheKey = normalized.slug.toLowerCase();
  if (!options.skipCache) {
    const hit = repoCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.data;
    }
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 8000);

  try {
    const { owner, repo } = normalized;
    const warnings: string[] = [];

    // 1. Metadata
    const metaRes = await fetchGitHubJson(fetchImpl, `/repos/${owner}/${repo}`, controller.signal);
    if (!metaRes.ok || typeof metaRes.data !== 'object' || metaRes.data === null) {
      throw new GitHubFetchError(404, 'NOT_FOUND', 'We could not find that public repository.');
    }
    const meta = metaRes.data as Record<string, unknown>;
    if (meta.private === true) {
      throw new GitHubFetchError(404, 'NOT_FOUND', 'Only public repositories can be inspected.');
    }

    const actualOwner = typeof (meta.owner as Record<string, unknown> | undefined)?.login === 'string'
      ? String((meta.owner as Record<string, unknown>).login)
      : owner;
    const actualName = typeof meta.name === 'string' ? meta.name : repo;
    const defaultBranch = typeof meta.default_branch === 'string' ? meta.default_branch : 'main';
    const description =
      typeof meta.description === 'string' && meta.description.trim()
        ? meta.description.trim().slice(0, 400)
        : null;

    // 2. Root contents
    let rootNames: string[] = [];
    const contentsRes = await fetchGitHubJson(
      fetchImpl,
      `/repos/${owner}/${repo}/contents`,
      controller.signal
    );
    if (contentsRes.ok && Array.isArray(contentsRes.data)) {
      rootNames = contentsRes.data
        .map((entry) =>
          typeof entry === 'object' && entry !== null && typeof (entry as Record<string, unknown>).name === 'string'
            ? String((entry as Record<string, unknown>).name).slice(0, 120)
            : ''
        )
        .filter(Boolean)
        .slice(0, 40);
    } else {
      warnings.push('Root file listing was unavailable.');
    }

    const sources: RepositorySource[] = [];
    let remainingBudget = MAX_TOTAL_EXCERPT_CHARS;

    // 3. README
    const readmeRes = await fetchGitHubJson(
      fetchImpl,
      `/repos/${owner}/${repo}/readme`,
      controller.signal
    );
    if (readmeRes.ok && typeof readmeRes.data === 'object' && readmeRes.data !== null) {
      const rm = readmeRes.data as Record<string, unknown>;
      const pathName = typeof rm.path === 'string' ? rm.path : 'README.md';
      const fallbackHref = `https://github.com/${actualOwner}/${actualName}/blob/${encodeURIComponent(defaultBranch)}/${encodeURIComponent(pathName)}`;
      const href = isSafeGitHubHtmlUrl(rm.html_url, actualOwner, actualName) ?? fallbackHref;
      const decoded =
        rm.encoding === 'base64' && typeof rm.content === 'string'
          ? decodeGitHubBase64Text(rm.content)
          : null;
      if (decoded) {
        const excerpt = sanitizeExcerpt(decoded, Math.min(1800, remainingBudget));
        remainingBudget -= excerpt.length;
        sources.push({ path: pathName, href, excerpt: excerpt || '(README is empty.)' });
      } else {
        warnings.push('README could not be decoded as plain text.');
      }
    } else {
      warnings.push('No README found at repository root.');
    }

    // 4. Optional root CONTRIBUTING guide (strictly max 4 calls total)
    const contributingName = rootNames.find((n) => n.toLowerCase() === 'contributing.md');
    if (contributingName && remainingBudget > 200) {
      const contribRes = await fetchGitHubJson(
        fetchImpl,
        `/repos/${owner}/${repo}/contents/${encodeURIComponent(contributingName)}`,
        controller.signal
      );
      if (contribRes.ok && typeof contribRes.data === 'object' && contribRes.data !== null) {
        const cf = contribRes.data as Record<string, unknown>;
        const fallbackHref = `https://github.com/${actualOwner}/${actualName}/blob/${encodeURIComponent(defaultBranch)}/${encodeURIComponent(contributingName)}`;
        const href = isSafeGitHubHtmlUrl(cf.html_url, actualOwner, actualName) ?? fallbackHref;
        const decoded =
          cf.encoding === 'base64' && typeof cf.content === 'string'
            ? decodeGitHubBase64Text(cf.content)
            : null;
        if (decoded) {
          const excerpt = sanitizeExcerpt(decoded, Math.min(1200, remainingBudget));
          sources.push({
            path: contributingName,
            href,
            excerpt: excerpt || '(CONTRIBUTING.md is empty.)',
          });
        }
      }
    } else if (!contributingName) {
      warnings.push('No root CONTRIBUTING.md found (guides may live in docs/ or .github/).');
    }

    const result: RepositoryResponse = {
      owner: actualOwner,
      name: actualName,
      defaultBranch,
      description,
      rootNames,
      sources,
      warnings,
      fetchedAt: new Date().toISOString(),
      sample: false,
    };

    if (!options.skipCache) {
      repoCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: result });
    }
    return result;
  } catch (err) {
    if (err instanceof GitHubFetchError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new GitHubFetchError(504, 'TIMEOUT', 'GitHub request timed out.', true);
    }
    throw new GitHubFetchError(502, 'BAD_PROVIDER_REPLY', 'Could not reach GitHub.', true);
  } finally {
    clearTimeout(timeout);
  }
}
