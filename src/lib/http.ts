import "server-only";
import { USER_AGENT } from "./env";

export class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/**
 * fetch() + JSON with a timeout, identifying User-Agent and Next.js data cache.
 * External APIs are slow or flaky sometimes; nothing here should hang a request.
 */
export async function fetchJson<T>(
  url: string,
  init: RequestInit & { timeoutMs?: number; revalidate?: number | false } = {},
): Promise<T> {
  const { timeoutMs = 8000, revalidate = 60 * 60 * 24, headers, ...rest } = init;
  const res = await fetch(url, {
    ...rest,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(timeoutMs),
    next: revalidate === false ? undefined : { revalidate },
    cache: revalidate === false ? "no-store" : undefined,
  });
  if (!res.ok) throw new HttpError(`${res.status} from ${new URL(url).host}`, res.status);
  return (await res.json()) as T;
}

/** Run a promise but resolve to `fallback` instead of throwing. */
export async function settle<T>(p: Promise<T>, fallback: T, label?: string): Promise<T> {
  try {
    return await p;
  } catch (err) {
    if (label) console.warn(`[${label}]`, err instanceof Error ? err.message : err);
    return fallback;
  }
}
