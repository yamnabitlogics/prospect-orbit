import { ExportFormat, TaskStatus, TaskType } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { plannerAgent } from "../agents/index.js";
import { resolveTaskTargetUrl } from "../automation/urls.js";
import { auditLog } from "../services/logging.service.js";
import {
  ensureLiveBrowser,
  getBrowserPage,
  navigateSessionTo,
  recoverBrowser,
} from "../services/browser-manager.service.js";
import {
  captureFailureScreenshot,
  enrichLeadFromProfile,
  runCompanyExtraction,
  runExportTask,
  runReportTask,
  runSearchWorkflow,
} from "../automation/extractor.js";
import { notifyUser } from "../services/notification.service.js";
import { queue } from "../services/queue.service.js";

const running = new Set<string>();

export async function createTask(input: {
  userId: string;
  type: TaskType;
  title: string;
  payload?: Record<string, unknown>;
  browserSessionId?: string;
  requiresApproval?: boolean;
}) {
  const plan = await plannerAgent.planTask(input.title);
  const needsBrowser =
    input.type === TaskType.SEARCH || input.type === TaskType.COMPANY_PROFILE;
  let browserSessionId = input.browserSessionId;

  if (needsBrowser) {
    const live = await ensureLiveBrowser(input.userId, browserSessionId);
    browserSessionId = live.id;
    const target = resolveTaskTargetUrl(input.type, input.payload || {});
    if (target) {
      try {
        await navigateSessionTo(live.id, target);
      } catch {
        // Task runner will navigate again on execution.
      }
    }
  }

  const task = await prisma.task.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      payload: JSON.stringify({ ...input.payload, plan }),
      browserSessionId,
      requiresApproval: input.requiresApproval ?? false,
      status: input.requiresApproval ? TaskStatus.PAUSED : TaskStatus.PENDING,
    },
  });
  await auditLog({ userId: input.userId, taskId: task.id, action: "task.create", message: task.title });
  await queue.enqueue({ taskId: task.id });
  if (!task.requiresApproval) void processQueue();
  return task;
}

export async function listTasks(userId?: string) {
  return prisma.task.findMany({
    where: userId ? { userId } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function getTask(id: string) {
  return prisma.task.findUnique({ where: { id } });
}

export async function approveTask(id: string, userId: string) {
  const task = await prisma.task.update({
    where: { id },
    data: { status: TaskStatus.PENDING, approvedAt: new Date(), requiresApproval: false },
  });
  await notifyUser(userId, "Task approved", task.title);
  void processQueue();
  return task;
}

export async function pauseTask(id: string) {
  return prisma.task.update({ where: { id }, data: { status: TaskStatus.PAUSED } });
}

export async function resumeTask(id: string) {
  const task = await prisma.task.update({
    where: { id },
    data: { status: TaskStatus.PENDING, approvedAt: new Date() },
  });
  void processQueue();
  return task;
}

export async function cancelTask(id: string) {
  return prisma.task.update({
    where: { id },
    data: { status: TaskStatus.CANCELLED, completedAt: new Date() },
  });
}

export async function retryTask(id: string) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw new Error("Task not found");
  const updated = await prisma.task.update({
    where: { id },
    data: {
      status: TaskStatus.PENDING,
      retryCount: task.retryCount + 1,
      errorMessage: null,
    },
  });
  void processQueue();
  return updated;
}

async function executeTask(taskId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.status !== TaskStatus.PENDING) return;

  running.add(taskId);
  await prisma.task.update({
    where: { id: taskId },
    data: { status: TaskStatus.RUNNING, startedAt: new Date() },
  });

  const payload = JSON.parse(task.payload || "{}") as Record<string, unknown>;
  const needsBrowser =
    task.type === TaskType.SEARCH || task.type === TaskType.COMPANY_PROFILE;

  let browserSessionId = task.browserSessionId;
  if (needsBrowser) {
    const live = await ensureLiveBrowser(task.userId, browserSessionId);
    browserSessionId = live.id;
    if (browserSessionId !== task.browserSessionId) {
      await prisma.task.update({ where: { id: taskId }, data: { browserSessionId } });
    }
  }

  const page = browserSessionId ? await getBrowserPage(browserSessionId) : null;

  try {
    if (task.type === TaskType.SEARCH) {
      if (!browserSessionId) throw new Error("SEARCH task requires browserSessionId");
      await runSearchWorkflow(
        taskId,
        browserSessionId,
        String(payload.query || task.title),
        payload.authorizedUrl ? String(payload.authorizedUrl) : undefined
      );
    } else if (task.type === TaskType.COMPANY_PROFILE) {
      if (!browserSessionId) throw new Error("COMPANY_PROFILE task requires browserSessionId");
      const targetUrl =
        resolveTaskTargetUrl(TaskType.COMPANY_PROFILE, payload) ||
        String(payload.url || "").trim();
      if (!targetUrl) throw new Error("COMPANY_PROFILE requires a company URL or search query");
      await runCompanyExtraction(taskId, browserSessionId, targetUrl);
    } else if (task.type === TaskType.LEAD_ENRICH) {
      const leadId = String(payload.leadId || "");
      if (!leadId) throw new Error("LEAD_ENRICH requires payload.leadId");
      const lead = await enrichLeadFromProfile(leadId);
      await prisma.task.update({
        where: { id: taskId },
        data: { result: JSON.stringify(lead) },
      });
    } else if (task.type === TaskType.EXPORT) {
      const format = (payload.format || "CSV") as ExportFormat;
      await runExportTask(taskId, format);
    } else if (task.type === TaskType.REPORT) {
      await runReportTask(taskId, String(payload.type || "pipeline"), String(payload.title || task.title));
    }

    await prisma.task.update({
      where: { id: taskId },
      data: { status: TaskStatus.COMPLETED, completedAt: new Date() },
    });
    await notifyUser(task.userId, "Task completed", task.title);
    await auditLog({ taskId, userId: task.userId, action: "task.complete", message: task.title });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown task error";
    if (browserSessionId && (message.includes("closed") || message.includes("Target page"))) {
      await recoverBrowser(browserSessionId, task.userId);
    }
    await captureFailureScreenshot(taskId, page);
    const nonRetryable =
      message.includes("requires browserSessionId") ||
      message.includes("requires payload") ||
      message.includes("requires a company URL") ||
      message.includes("Browser session not available");
    const shouldRetry = !nonRetryable && task.retryCount < task.maxRetries;
    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: shouldRetry ? TaskStatus.PENDING : TaskStatus.FAILED,
        errorMessage: message,
        completedAt: shouldRetry ? null : new Date(),
        retryCount: shouldRetry ? task.retryCount + 1 : task.retryCount,
      },
    });
    await notifyUser(task.userId, shouldRetry ? "Task retry scheduled" : "Task failed", `${task.title}: ${message}`);
    await auditLog({
      taskId,
      userId: task.userId,
      level: "error",
      action: "task.failed",
      message,
    });
  } finally {
    running.delete(taskId);
    void processQueue();
  }
}

export async function processQueue() {
  const pending = await prisma.task.findMany({
    where: { status: TaskStatus.PENDING, requiresApproval: false },
    orderBy: { createdAt: "asc" },
    take: 3,
  });
  for (const task of pending) {
    if (!running.has(task.id)) {
      void executeTask(task.id);
    }
  }
}
