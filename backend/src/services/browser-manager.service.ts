import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { auditLog } from "./logging.service.js";

type ManagedBrowser = {
  sessionId: string;
  browser: Browser;
  context: BrowserContext;
  page: Page;
};

const active = new Map<string, ManagedBrowser>();

export async function listBrowserSessions(userId: string) {
  const sessions = await prisma.browserSession.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 30,
  });
  const live = sessions.filter((s) => s.status !== "STOPPED" && s.status !== "ERROR");
  if (live.length > 0) return live.slice(0, 10);
  return sessions.filter((s) => s.status === "STOPPED").slice(0, 3);
}

export function isBrowserLive(sessionId: string): boolean {
  return active.has(sessionId);
}

/** Launch or reattach Playwright for this user; returns a session with a live page. */
export async function ensureLiveBrowser(userId: string, preferredSessionId?: string | null) {
  if (preferredSessionId && active.has(preferredSessionId)) {
    const session = await prisma.browserSession.findFirst({
      where: { id: preferredSessionId, userId },
    });
    if (session && session.status !== "STOPPED" && session.status !== "ERROR") {
      return session;
    }
  }

  const reusable = await getReusableSession(userId);
  if (reusable) {
    return startBrowser(userId, reusable.id);
  }

  return startBrowser(userId, preferredSessionId || undefined);
}

export async function getReusableSession(userId: string) {
  return prisma.browserSession.findFirst({
    where: {
      userId,
      status: { in: ["READY", "AWAITING_LOGIN", "STARTING"] },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function startBrowser(
  userId: string,
  reuseSessionId?: string,
  initialUrl?: string
) {
  if (reuseSessionId && active.has(reuseSessionId)) {
    const session = await prisma.browserSession.findUnique({ where: { id: reuseSessionId } });
    if (session && initialUrl) {
      await navigateSessionTo(reuseSessionId, initialUrl);
    }
    return session;
  }

  const profilePath = join(config.browserProfileDir, userId);
  mkdirSync(profilePath, { recursive: true });

  const session =
    reuseSessionId &&
    (await prisma.browserSession.findFirst({ where: { id: reuseSessionId, userId } }))
      ? await prisma.browserSession.update({
          where: { id: reuseSessionId },
          data: { status: "STARTING" },
        })
      : await (async () => {
          const existing = await prisma.browserSession.findFirst({
            where: { userId, status: { in: ["STARTING", "AWAITING_LOGIN"] } },
            orderBy: { updatedAt: "desc" },
          });
          if (existing) {
            return prisma.browserSession.update({
              where: { id: existing.id },
              data: { status: "STARTING" },
            });
          }
          return prisma.browserSession.create({
            data: { userId, profilePath, status: "STARTING" },
          });
        })();

  try {
    const context = await chromium.launchPersistentContext(profilePath, {
      headless: config.headless,
      channel: "chromium",
      viewport: { width: 1400, height: 900 },
    });
    const browser = context.browser()!;
    const page = context.pages()[0] || (await context.newPage());

    active.set(session.id, { sessionId: session.id, browser, context, page });

    if (initialUrl) {
      await page.goto(initialUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    } else {
      await page.goto("https://www.google.com", { waitUntil: "domcontentloaded", timeout: 30000 });
    }

    await prisma.browserSession.update({
      where: { id: session.id },
      data: { status: "AWAITING_LOGIN", lastUrl: page.url() },
    });

    await auditLog({ userId, action: "browser.start", message: "Browser session started" });
    return session;
  } catch (error) {
    await prisma.browserSession.update({
      where: { id: session.id },
      data: { status: "ERROR" },
    });
    throw error;
  }
}

export async function stopBrowser(sessionId: string, userId: string) {
  const managed = active.get(sessionId);
  if (managed) {
    await managed.context.close();
    active.delete(sessionId);
  }
  await prisma.browserSession.updateMany({
    where: { id: sessionId, userId },
    data: { status: "STOPPED" },
  });
  await auditLog({ userId, action: "browser.stop", message: "Browser session stopped" });
}

export async function getBrowserPage(sessionId: string): Promise<Page | null> {
  return active.get(sessionId)?.page || null;
}

export async function navigateSessionTo(
  sessionId: string,
  url: string,
  options?: { waitForLoginMs?: number }
) {
  const page = await getBrowserPage(sessionId);
  if (!page) throw new Error("Browser session not available");

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(800);

  const { urlNeedsInteractiveLogin } = await import("../automation/urls.js");
  if (urlNeedsInteractiveLogin(url) || urlNeedsInteractiveLogin(page.url())) {
    await waitForInteractiveLogin(page, options?.waitForLoginMs ?? 120_000);
  }

  await prisma.browserSession.update({
    where: { id: sessionId },
    data: { lastUrl: page.url(), status: "READY", loginDetectedAt: new Date() },
  });

  return page.url();
}

async function waitForInteractiveLogin(page: Page, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const current = page.url();
    const passwordFields = await page.locator('input[type="password"]').count();
    const onLogin =
      passwordFields > 0 ||
      /login|signin|checkpoint|authwall|uas\/|session_redirect/i.test(current);
    if (!onLogin) return;
    await page.waitForTimeout(2500);
  }
}

export async function detectManualLogin(sessionId: string) {
  const page = await getBrowserPage(sessionId);
  if (!page) return false;
  const url = page.url();
  const loggedInHeuristic =
    !url.includes("login") && !url.includes("signin") && !url.includes("checkpoint");
  if (loggedInHeuristic) {
    await prisma.browserSession.update({
      where: { id: sessionId },
      data: { status: "READY", loginDetectedAt: new Date(), lastUrl: url },
    });
    return true;
  }
  return false;
}

export async function recoverBrowser(sessionId: string, userId: string) {
  await stopBrowser(sessionId, userId);
  return startBrowser(userId);
}
