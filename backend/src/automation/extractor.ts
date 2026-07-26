import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import { TaskType } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { companyAnalysisAgent, leadScoringAgent, researchAgent, summaryGenerator } from "../agents/index.js";
import { getBrowserPage, navigateSessionTo } from "../services/browser-manager.service.js";
import { resolveTaskTargetUrl } from "./urls.js";
import { auditLog } from "../services/logging.service.js";
import { exportLeads } from "../services/export.service.js";
import { createReport } from "../services/export.service.js";
import { reportGenerator } from "../agents/index.js";

function fingerprint(parts: (string | undefined | null)[]) {
  return parts.filter(Boolean).join("|").toLowerCase().trim();
}

export async function extractVisibleSearchResults(page: Page, limit = 20) {
  const items = await page.evaluate((max) => {
    const nodes = Array.from(document.querySelectorAll("a, h2, h3, li, span"));
    return nodes
      .map((n) => ({ text: (n.textContent || "").trim(), href: (n as HTMLAnchorElement).href || "" }))
      .filter((x) => x.text.length > 3)
      .slice(0, max);
  }, limit);
  return items;
}

export async function extractVisibleLeads(page: Page, limit = 30) {
  const rows = await page.evaluate((max) => {
    const candidates = Array.from(document.querySelectorAll("li, tr, article, div"));
    return candidates
      .map((el) => ({
        text: (el.textContent || "").replace(/\s+/g, " ").trim(),
        href: (el.querySelector("a") as HTMLAnchorElement | null)?.href || "",
      }))
      .filter((x) => x.text.length > 20)
      .slice(0, max);
  }, limit);
  return rows;
}

export async function extractCompanyProfile(page: Page) {
  const title = await page.title();
  const text = await page.evaluate(() => document.body.innerText.slice(0, 8000));
  return { title, text, url: page.url() };
}

async function persistExtractedLeads(rows: { text: string; href: string }[]) {
  const created: string[] = [];
  for (const row of rows) {
    const parts = row.text.split(" ");
    const firstName = parts[0] || "Unknown";
    const lastName = parts[1] || "Lead";
    const fp = fingerprint([row.href, firstName, lastName, row.text.slice(0, 80)]);
    const duplicate = await prisma.lead.findUnique({ where: { fingerprint: fp } });
    if (duplicate) continue;
    const lead = await prisma.lead.create({
      data: {
        firstName,
        lastName,
        title: row.text.slice(0, 120),
        linkedinUrl: row.href || null,
        sourceUrl: row.href || null,
        fingerprint: fp,
        signalsJson: JSON.stringify({ extractedFrom: "authorized_session" }),
      },
    });
    const scored = await leadScoringAgent.score({ lead: row.text, href: row.href });
    const summary = await summaryGenerator.leadSummary({ lead: row.text, score: scored.score });
    await prisma.lead.update({
      where: { id: lead.id },
      data: { opportunityScore: scored.score, aiSummary: summary },
    });
    created.push(lead.id);
  }
  return created;
}

export async function runSearchWorkflow(
  taskId: string,
  sessionId: string,
  query: string,
  authorizedUrl?: string
) {
  const page = await getBrowserPage(sessionId);
  if (!page) throw new Error("Browser session not available");

  const target =
    authorizedUrl?.trim() ||
    resolveTaskTargetUrl(TaskType.SEARCH, { query }) ||
    `https://www.google.com/search?q=${encodeURIComponent(query)}`;

  await navigateSessionTo(sessionId, target);

  if (authorizedUrl) {
    const leads = await extractVisibleLeads(page);
    const importedLeadIds = await persistExtractedLeads(leads);
    const summary = await researchAgent.summarizeFindings(JSON.stringify(leads.slice(0, 10)));
    const result = { mode: "authorized_session", importedLeadIds, leadsFound: leads.length, summary };
    await prisma.task.update({ where: { id: taskId }, data: { result: JSON.stringify(result) } });
    await auditLog({ taskId, action: "workflow.authorized_search", message: `Authorized extraction: ${query}` });
    return result;
  }

  const results = await extractVisibleSearchResults(page);
  const summary = await researchAgent.summarizeFindings(JSON.stringify(results));
  await prisma.task.update({
    where: { id: taskId },
    data: { result: JSON.stringify({ mode: "web_search", results, summary }) },
  });
  await auditLog({ taskId, action: "workflow.search", message: `Search completed: ${query}` });
  return { results, summary };
}

export async function runCompanyExtraction(taskId: string, sessionId: string, url: string) {
  const page = await getBrowserPage(sessionId);
  if (!page) throw new Error("Browser session not available");

  await navigateSessionTo(sessionId, url);
  const profile = await extractCompanyProfile(page);
  const analysis = await companyAnalysisAgent.analyze(profile);

  const fp = fingerprint([profile.title, url]);
  const company = await prisma.company.upsert({
    where: { fingerprint: fp },
    create: {
      name: profile.title || "Unknown Company",
      website: url,
      description: profile.text,
      aiSummary: typeof analysis.summary === "string" ? analysis.summary : JSON.stringify(analysis),
      profileJson: JSON.stringify(profile),
      sourceUrl: url,
      fingerprint: fp,
    },
    update: {
      description: profile.text,
      aiSummary: typeof analysis.summary === "string" ? analysis.summary : JSON.stringify(analysis),
      profileJson: JSON.stringify(profile),
    },
  });

  await prisma.task.update({
    where: { id: taskId },
    data: { result: JSON.stringify({ companyId: company.id, analysis }) },
  });
  return company;
}

export async function enrichLeadFromProfile(leadId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId }, include: { company: true } });
  if (!lead) throw new Error("Lead not found");

  const scored = await leadScoringAgent.score({
    name: `${lead.firstName || ""} ${lead.lastName || ""}`.trim(),
    title: lead.title,
    company: lead.company?.name,
    signals: lead.signalsJson,
  });
  const summary = await summaryGenerator.leadSummary({
    lead,
    company: lead.company,
    score: scored.score,
  });

  return prisma.lead.update({
    where: { id: leadId },
    data: { opportunityScore: scored.score, aiSummary: summary },
  });
}

export async function detectDuplicateLead(input: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  linkedinUrl?: string | null;
}) {
  const fp = fingerprint([input.email, input.linkedinUrl, input.firstName, input.lastName]);
  return prisma.lead.findUnique({ where: { fingerprint: fp } });
}

export async function runExportTask(taskId: string, format: "CSV" | "JSON" | "EXCEL" | "CRM") {
  const exported = await exportLeads(format);
  await prisma.task.update({
    where: { id: taskId },
    data: { result: JSON.stringify(exported) },
  });
  return exported;
}

export async function runReportTask(taskId: string, type: string, title: string) {
  const [leads, companies, tasks] = await Promise.all([
    prisma.lead.count(),
    prisma.company.count(),
    prisma.task.groupBy({ by: ["status"], _count: true }),
  ]);
  const markdown = await reportGenerator.generate(type, { leads, companies, tasks });
  const report = await createReport(type, title, { markdown, leads, companies, tasks });
  await prisma.task.update({
    where: { id: taskId },
    data: { result: JSON.stringify(report) },
  });
  return report;
}

export async function captureFailureScreenshot(taskId: string, page?: Page | null) {
  if (!page) return null;
  try {
    mkdirSync("./data/screenshots", { recursive: true });
    const path = join("./data/screenshots", `${taskId}.png`);
    await page.screenshot({ path, fullPage: true });
    await prisma.task.update({ where: { id: taskId }, data: { screenshotPath: path } });
    return path;
  } catch {
    return null;
  }
}
