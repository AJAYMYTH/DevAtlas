const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;

export interface NormalizedRepo {
  owner: string;
  repo: string;
  slug: string;
}

/**
 * Strictly parses a public GitHub owner/repo pair or canonical HTTPS github.com URL.
 * Rejects credentials, ports, query strings, fragments, dot segments, encoded slashes,
 * foreign hosts, and ambiguous paths (docs/08-MCP.md).
 */
export function normalizeGitHubRepo(input: string): NormalizedRepo | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 240) return null;
  if (/%2f|%5c|\\/i.test(trimmed)) return null;

  let rawOwner: string;
  let rawRepo: string;

  if (/^https?:\/\//i.test(trimmed)) {
    // Reject explicit ports including default :443, since WHATWG URL strips default ports from url.port
    if (/^https?:\/\/[^/?#]*:\d+/i.test(trimmed)) return null;
    let url: URL;
    try {
      url = new URL(trimmed);
    } catch {
      return null;
    }

    if (url.protocol !== 'https:') return null;
    if (url.hostname.toLowerCase() !== 'github.com') return null;
    if (url.username || url.password || url.port || url.search || url.hash) return null;

    const pathTrimmed = url.pathname.replace(/^\/+|\/+$/g, '');
    const parts = pathTrimmed.split('/');
    if (parts.length !== 2) return null;
    rawOwner = parts[0] ?? '';
    rawRepo = parts[1] ?? '';
  } else {
    if (trimmed.includes('://') || trimmed.includes('?') || trimmed.includes('#') || trimmed.includes('@') || trimmed.includes(':')) {
      return null;
    }
    const pathTrimmed = trimmed.replace(/^\/+|\/+$/g, '');
    const parts = pathTrimmed.split('/');
    if (parts.length !== 2) return null;
    rawOwner = parts[0] ?? '';
    rawRepo = parts[1] ?? '';
  }

  rawRepo = rawRepo.replace(/\.git$/i, '');

  if (
    rawOwner === '.' ||
    rawOwner === '..' ||
    rawRepo === '.' ||
    rawRepo === '..' ||
    rawRepo.includes('..')
  ) {
    return null;
  }

  if (!OWNER_RE.test(rawOwner) || !REPO_RE.test(rawRepo)) return null;

  return {
    owner: rawOwner,
    repo: rawRepo,
    slug: `${rawOwner}/${rawRepo}`,
  };
}
