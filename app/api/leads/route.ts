import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PipelineStage } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const stage = searchParams.get("stage") || "";
    const sort = searchParams.get("sort") || "leadScore";
    const order = searchParams.get("order") || "desc";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { title: { contains: search } },
        { company: { name: { contains: search } } },
        { company: { industry: { contains: search } } },
      ];
    }
    if (stage && stage !== "ALL") {
      where.pipelineStage = stage as PipelineStage;
    }

    const orderBy: Record<string, string> = {};
    if (sort === "name") orderBy.firstName = order;
    else if (sort === "company") orderBy.company = { name: order };
    else if (sort === "stage") orderBy.pipelineStage = order;
    else orderBy.leadScore = order;

    const leads = await prisma.lead.findMany({
      where,
      include: { company: true },
      orderBy,
    });

    return NextResponse.json(leads);
  } catch (error) {
    console.error("GET /api/leads failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch leads. Run `npm run db:push` to create the database." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const lead = await prisma.lead.create({
    data: body,
    include: { company: true },
  });
  return NextResponse.json(lead, { status: 201 });
}
