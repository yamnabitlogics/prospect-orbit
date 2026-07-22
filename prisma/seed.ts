import { PrismaClient, PipelineStage } from "@prisma/client";
import { DEMO_COMPANIES, generateLeads } from "../lib/demo-data";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.activity.deleteMany();
  await prisma.email.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.company.deleteMany();

  const companies = [];
  for (const c of DEMO_COMPANIES) {
    const company = await prisma.company.create({
      data: {
        name: c.name,
        industry: c.industry,
        website: c.website,
        location: c.location,
        employeeCount: c.employeeCount,
        painPoints: JSON.stringify(c.painPoints),
        aiSummary: `${c.name} is a leading ${c.industry} company headquartered in ${c.location}. With ${c.employeeCount} employees, they are actively evaluating solutions to improve sales efficiency and pipeline velocity.`,
      },
    });
    companies.push(company);
  }

  const companyMap = new Map(companies.map((c) => [c.name, c.id]));
  const leadsData = generateLeads(100, DEMO_COMPANIES.map((c) => c.name));

  for (const lead of leadsData) {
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
        pipelineStage: lead.pipelineStage as PipelineStage,
        companyId,
      },
    });
  }

  await prisma.activity.createMany({
    data: [
      { type: "import", title: "Demo data seeded", description: "100 leads and 50 companies loaded" },
      { type: "research", title: "AI research completed for Microsoft", description: "Company profile generated" },
      { type: "email", title: "Cold email generated for Sarah Johnson", description: "Professional tone, medium length" },
      { type: "score", title: "Lead scores updated", description: "42 leads scored above 70" },
      { type: "pipeline", title: "3 leads moved to Meeting stage", description: "Pipeline updated" },
    ],
  });

  console.log(`✅ Seeded ${companies.length} companies and ${leadsData.length} leads`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
