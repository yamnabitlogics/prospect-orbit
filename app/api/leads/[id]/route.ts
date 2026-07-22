import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { company: true, emails: { orderBy: { createdAt: "desc" } }, activities: { orderBy: { createdAt: "desc" } } },
  });
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lead);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const lead = await prisma.lead.update({
    where: { id },
    data: body,
    include: { company: true },
  });

  if (body.pipelineStage) {
    await prisma.activity.create({
      data: {
        leadId: id,
        type: "pipeline",
        title: `Moved to ${body.pipelineStage}`,
        description: `Pipeline stage updated`,
      },
    });
  }

  return NextResponse.json(lead);
}
