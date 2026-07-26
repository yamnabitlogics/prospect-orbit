import { processQueue } from "./automation.service.js";
import { prisma } from "../lib/prisma.js";
import { auditLog } from "./logging.service.js";

export function startScheduler() {
  setInterval(() => {
    void processQueue();
  }, 4000);

  setInterval(() => {
    void expireStaleSessions();
  }, 60_000);
}

async function expireStaleSessions() {
  const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 12);
  const stale = await prisma.browserSession.findMany({
    where: {
      status: { in: ["AWAITING_LOGIN", "READY"] },
      updatedAt: { lt: cutoff },
    },
    take: 20,
  });
  for (const session of stale) {
    await prisma.browserSession.update({
      where: { id: session.id },
      data: { status: "STOPPED", expiresAt: new Date() },
    });
    await auditLog({
      userId: session.userId,
      action: "browser.session.expired",
      message: `Session ${session.id} marked expired`,
    });
  }
}
