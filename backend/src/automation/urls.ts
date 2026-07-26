import { TaskType } from "@prisma/client";

export function resolveTaskTargetUrl(
  type: TaskType,
  payload: Record<string, unknown>
): string | undefined {
  const query = String(payload.query || "").trim();
  const direct = String(payload.url || payload.authorizedUrl || "").trim();

  if (type === TaskType.SEARCH) {
    if (direct) return direct;
    if (query) return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    return undefined;
  }

  if (type === TaskType.COMPANY_PROFILE) {
    if (direct) return direct;
    if (query) {
      return `https://www.google.com/search?q=${encodeURIComponent(`${query} company official site`)}`;
    }
    return undefined;
  }

  return undefined;
}

export function urlNeedsInteractiveLogin(url: string): boolean {
  return /linkedin\.com|salesnavigator|facebook\.com|twitter\.com|x\.com/i.test(url);
}
