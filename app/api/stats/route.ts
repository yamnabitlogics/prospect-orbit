import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PipelineStage } from "@prisma/client";

export async function GET() {
  const [totalLeads, qualifiedLeads, emailsGenerated, companies, pipelineGroups, recentActivity] =
    await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({
        where: {
          pipelineStage: {
            in: ["QUALIFIED", "CONTACTED", "MEETING", "PROPOSAL", "WON"],
          },
        },
      }),
      prisma.email.count(),
      prisma.company.count(),
      prisma.lead.groupBy({ by: ["pipelineStage"], _count: true }),
      prisma.activity.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { lead: { include: { company: true } } } }),
    ]);

  const pipelineByStage: Record<string, number> = {};
  for (const g of pipelineGroups) {
    pipelineByStage[g.pipelineStage] = g._count;
  }

  return NextResponse.json({
    totalLeads,
    qualifiedLeads,
    emailsGenerated,
    companies,
    pipelineByStage,
    recentActivity,
  });
}
