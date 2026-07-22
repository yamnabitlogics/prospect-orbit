import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEMO_COMPANIES, SALES_NAVIGATOR_DEMO_LEADS } from "@/lib/demo-data";

export async function POST() {
  const existing = await prisma.lead.count();
  if (existing > 0) {
    return NextResponse.json({ message: "Demo data already loaded", imported: 0, skipped: true });
  }

  const companyMap = new Map<string, string>();

  for (const c of DEMO_COMPANIES.slice(0, 10)) {
    const company = await prisma.company.upsert({
      where: { name: c.name },
      update: {},
      create: {
        name: c.name,
        industry: c.industry,
        website: c.website,
        location: c.location,
        employeeCount: c.employeeCount,
        painPoints: JSON.stringify(c.painPoints),
        aiSummary: `${c.name} is a leading ${c.industry} company based in ${c.location}.`,
      },
    });
    companyMap.set(c.name, company.id);
  }

  let imported = 0;
  for (const lead of SALES_NAVIGATOR_DEMO_LEADS) {
    const companyId = companyMap.get(lead.companyName);
    if (!companyId) continue;

    await prisma.lead.create({
      data: {
        firstName: lead.firstName,
        lastName: lead.lastName,
        title: lead.title,
        email: lead.email,
        linkedinUrl: lead.linkedinUrl,
        leadScore: lead.leadScore,
        buyingSignals: lead.buyingSignals,
        pipelineStage: lead.pipelineStage,
        companyId,
      },
    });
    imported++;
  }

  await prisma.activity.create({
    data: {
      type: "import",
      title: "Sales Navigator demo data loaded",
      description: `Imported ${imported} leads from demo dataset`,
    },
  });

  return NextResponse.json({ imported, message: `Loaded ${imported} demo leads` });
}

export async function DELETE() {
  await prisma.activity.deleteMany();
  await prisma.email.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.company.deleteMany();
  return NextResponse.json({ message: "All data cleared" });
}
