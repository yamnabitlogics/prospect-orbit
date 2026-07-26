import { prisma } from "../lib/prisma.js";

type LogLevel = "info" | "warn" | "error";

export async function auditLog(input: {
  userId?: string;
  taskId?: string;
  level?: LogLevel;
  action: string;
  message: string;
  meta?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      userId: input.userId,
      taskId: input.taskId,
      level: input.level || "info",
      action: input.action,
      message: input.message,
      metaJson: input.meta ? JSON.stringify(input.meta) : null,
    },
  });
}

export async function listLogs(limit = 100) {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { select: { email: true, name: true } }, task: { select: { title: true, type: true } } },
  });
}
