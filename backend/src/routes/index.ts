import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { ExportFormat } from "@prisma/client";
import { authenticateUser, registerUser } from "../services/auth.service.js";
import {
  approveTask,
  cancelTask,
  createTask,
  getTask,
  listTasks,
  pauseTask,
  resumeTask,
  retryTask,
} from "../services/automation.service.js";
import {
  getReusableSession,
  listBrowserSessions,
  startBrowser,
  stopBrowser,
} from "../services/browser-manager.service.js";
import { exportLeads, createReport } from "../services/export.service.js";
import { listLogs } from "../services/logging.service.js";
import { getSetting, listSettings, setSetting } from "../services/configuration.service.js";
import { listNotifications, markNotificationRead } from "../services/notification.service.js";
import { detectDuplicateLead } from "../automation/extractor.js";
import { prisma } from "../lib/prisma.js";
import { reportGenerator } from "../agents/index.js";
import { requireRole } from "../middleware/rbac.js";

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export async function registerRoutes(app: FastifyInstance) {
  app.decorate("authenticate", async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      await req.jwtVerify();
    } catch {
      reply.code(401).send({ error: "Unauthorized" });
    }
  });

  app.post("/auth/register", async (req, reply) => {
    const body = z
      .object({ email: z.string().email(), password: z.string().min(8), name: z.string().min(1) })
      .parse(req.body);
    const user = await registerUser(body);
    const token = await reply.jwtSign({ sub: user.id, email: user.email, role: "REP" });
    return { user, token };
  });

  app.post("/auth/login", async (req, reply) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await authenticateUser(body.email, body.password);
    if (!user) return reply.code(401).send({ error: "Invalid credentials" });
    const token = await reply.jwtSign({ sub: user.id, email: user.email, role: user.role });
    return { user, token };
  });

  app.get("/health", async () => {
    const [tasks, leads, companies, failedTasks] = await Promise.all([
      prisma.task.count(),
      prisma.lead.count(),
      prisma.company.count(),
      prisma.task.count({ where: { status: "FAILED" } }),
    ]);
    return {
      status: failedTasks > 10 ? "degraded" : "ok",
      tasks,
      leads,
      companies,
      failedTasks,
      uptimeSec: Math.floor(process.uptime()),
    };
  });

  app.post("/tasks", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const body = z
      .object({
        type: z.enum(["SEARCH", "COMPANY_PROFILE", "LEAD_ENRICH", "EXPORT", "REPORT"]),
        title: z.string(),
        payload: z.record(z.unknown()).optional(),
        browserSessionId: z.string().optional(),
        requiresApproval: z.boolean().optional(),
      })
      .parse(req.body);
    return createTask({ userId: user.sub, ...body });
  });

  app.get("/tasks", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    return listTasks(user.sub);
  });

  app.get("/tasks/:id", { preHandler: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const task = await getTask(id);
    if (!task) return reply.code(404).send({ error: "Not found" });
    return task;
  });

  app.post("/tasks/:id/approve", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const { id } = req.params as { id: string };
    return approveTask(id, user.sub);
  });

  app.post("/tasks/:id/pause", { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return pauseTask(id);
  });

  app.post("/tasks/:id/resume", { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return resumeTask(id);
  });

  app.post("/tasks/:id/retry", { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return retryTask(id);
  });

  app.post("/tasks/:id/cancel", { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return cancelTask(id);
  });

  app.post("/browser/start", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const body = z
      .object({
        reuse: z.boolean().optional(),
        initialUrl: z.string().url().optional(),
      })
      .parse(req.body ?? {});
    if (body.reuse) {
      const reused = await getReusableSession(user.sub);
      if (reused) return startBrowser(user.sub, reused.id, body.initialUrl);
    }
    return startBrowser(user.sub, undefined, body.initialUrl);
  });

  app.get("/browser/sessions", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    return listBrowserSessions(user.sub);
  });

  app.post("/browser/stop", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const body = z.object({ sessionId: z.string() }).parse(req.body);
    await stopBrowser(body.sessionId, user.sub);
    return { ok: true };
  });

  app.get("/leads", { preHandler: [app.authenticate] }, async (req) => {
    const q = z
      .object({ minScore: z.coerce.number().optional(), q: z.string().optional() })
      .parse(req.query ?? {});
    return prisma.lead.findMany({
      where: {
        opportunityScore: q.minScore ? { gte: q.minScore } : undefined,
        OR: q.q
          ? [
              { firstName: { contains: q.q } },
              { lastName: { contains: q.q } },
              { title: { contains: q.q } },
              { email: { contains: q.q } },
            ]
          : undefined,
      },
      include: { company: true },
      orderBy: { opportunityScore: "desc" },
    });
  });

  app.post("/leads", { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = z
      .object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        title: z.string().optional(),
        email: z.string().optional(),
        linkedinUrl: z.string().optional(),
        companyId: z.string().optional(),
      })
      .parse(req.body);
    const duplicate = await detectDuplicateLead(body);
    if (duplicate) {
      return reply.code(409).send({ error: "Duplicate lead detected", duplicateId: duplicate.id });
    }
    const fp = [body.email, body.linkedinUrl, body.firstName, body.lastName].filter(Boolean).join("|").toLowerCase();
    return prisma.lead.create({
      data: { ...body, fingerprint: fp || undefined },
      include: { company: true },
    });
  });

  app.get("/companies", { preHandler: [app.authenticate] }, async () => {
    return prisma.company.findMany({ orderBy: { updatedAt: "desc" } });
  });

  app.post("/reports", { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ type: z.string(), title: z.string() }).parse(req.body);
    const [leads, companies, tasks] = await Promise.all([
      prisma.lead.count(),
      prisma.company.count(),
      prisma.task.groupBy({ by: ["status"], _count: true }),
    ]);
    const markdown = await reportGenerator.generate(body.type, { leads, companies, tasks });
    return createReport(body.type, body.title, { markdown, leads, companies, tasks });
  });

  app.post("/export", { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ format: z.enum(["CSV", "JSON", "EXCEL", "CRM"]) }).parse(req.body);
    return exportLeads(body.format as ExportFormat);
  });

  app.get("/logs", { preHandler: [app.authenticate, requireRole("ADMIN", "MANAGER")] }, async () => listLogs());

  app.get("/notifications", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    return listNotifications(user.sub, true);
  });

  app.post("/notifications/:id/read", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const { id } = req.params as { id: string };
    await markNotificationRead(user.sub, id);
    return { ok: true };
  });

  app.get("/settings", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    return listSettings(user.sub);
  });

  app.post("/settings/api-key", { preHandler: [app.authenticate, requireRole("ADMIN", "MANAGER")] }, async (req) => {
    const user = req.user as { sub: string };
    const body = z.object({ provider: z.string(), apiKey: z.string().min(10) }).parse(req.body);
    await setSetting(user.sub, `apiKey:${body.provider}`, body.apiKey);
    return { ok: true };
  });

  app.get("/settings/prompts/:name", { preHandler: [app.authenticate] }, async (req) => {
    const user = req.user as { sub: string };
    const { name } = req.params as { name: string };
    const value = await getSetting(user.sub, `prompt:${name}`);
    return { name, value };
  });

  app.post("/settings/prompts/:name", { preHandler: [app.authenticate, requireRole("ADMIN", "MANAGER")] }, async (req) => {
    const user = req.user as { sub: string };
    const { name } = req.params as { name: string };
    const body = z.object({ value: z.string() }).parse(req.body);
    await setSetting(user.sub, `prompt:${name}`, body.value);
    return { ok: true };
  });

  app.get("/metrics", { preHandler: [app.authenticate] }, async () => {
    const [byStatus, exportsCount, reportsCount, avgScore] = await Promise.all([
      prisma.task.groupBy({ by: ["status"], _count: true }),
      prisma.export.count(),
      prisma.report.count(),
      prisma.lead.aggregate({ _avg: { opportunityScore: true } }),
    ]);
    return { byStatus, exportsCount, reportsCount, avgLeadScore: avgScore._avg.opportunityScore || 0 };
  });
}
