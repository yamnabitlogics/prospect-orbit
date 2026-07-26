import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { ExportFormat } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export async function exportLeads(format: ExportFormat) {
  const leads = await prisma.lead.findMany({ include: { company: true } });
  mkdirSync("./data/exports", { recursive: true });
  const stamp = Date.now();

  if (format === ExportFormat.JSON) {
    const filePath = join("./data/exports", `leads-${stamp}.json`);
    writeFileSync(filePath, JSON.stringify(leads, null, 2));
    return saveExport(format, filePath, leads.length);
  }

  if (format === ExportFormat.CSV) {
    const filePath = join("./data/exports", `leads-${stamp}.csv`);
    const header = "id,firstName,lastName,title,email,company,score\n";
    const rows = leads
      .map((l) =>
        [
          l.id,
          l.firstName,
          l.lastName,
          l.title,
          l.email,
          l.company?.name,
          l.opportunityScore,
        ]
          .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    writeFileSync(filePath, header + rows);
    return saveExport(format, filePath, leads.length);
  }

  if (format === ExportFormat.EXCEL) {
    const filePath = join("./data/exports", `leads-${stamp}.xlsx`);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Leads");
    ws.addRow(["ID", "First Name", "Last Name", "Title", "Email", "Company", "Score"]);
    for (const l of leads) {
      ws.addRow([l.id, l.firstName, l.lastName, l.title, l.email, l.company?.name, l.opportunityScore]);
    }
    await wb.xlsx.writeFile(filePath);
    return saveExport(format, filePath, leads.length);
  }

  const filePath = join("./data/exports", `leads-crm-${stamp}.json`);
  const crm = leads.map((l) => ({
    externalId: l.id,
    first_name: l.firstName,
    last_name: l.lastName,
    email: l.email,
    company: l.company?.name,
    lead_score: l.opportunityScore,
    summary: l.aiSummary,
  }));
  writeFileSync(filePath, JSON.stringify(crm, null, 2));
  return saveExport(ExportFormat.CRM, filePath, leads.length);
}

async function saveExport(format: ExportFormat, filePath: string, rowCount: number) {
  return prisma.export.create({
    data: { format, filePath, rowCount, metaJson: JSON.stringify({ createdBy: "system" }) },
  });
}

export async function createReport(type: string, title: string, content: Record<string, unknown>) {
  return prisma.report.create({
    data: { type, title, contentJson: JSON.stringify(content) },
  });
}
