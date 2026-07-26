import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@sales.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        email,
        name: "Admin User",
        role: "ADMIN",
        passwordHash: await bcrypt.hash("admin12345", 10),
      },
    });
  }

  const companyCount = await prisma.company.count();
  if (companyCount === 0) {
    const company = await prisma.company.create({
      data: {
        name: "Acme Robotics",
        industry: "Manufacturing",
        website: "https://example.com",
        aiSummary: "Demo company for SRS acceptance testing.",
        fingerprint: "acme-robotics",
      },
    });
    await prisma.lead.create({
      data: {
        firstName: "Jane",
        lastName: "Seller",
        title: "VP Sales",
        email: "jane@acmerobotics.com",
        companyId: company.id,
        opportunityScore: 78,
        aiSummary: "Strong buying signals in Q3 expansion.",
        fingerprint: "jane-seller-acme",
      },
    });
  }
}

main()
  .finally(() => prisma.$disconnect());
