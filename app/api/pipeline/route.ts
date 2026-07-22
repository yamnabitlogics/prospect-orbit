import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const leads = await prisma.lead.findMany({
    include: { company: true },
    orderBy: { updatedAt: "desc" },
  });

  const board: Record<string, typeof leads> = {};
  const stages = ["NEW", "QUALIFIED", "CONTACTED", "MEETING", "PROPOSAL", "WON", "LOST"];
  for (const s of stages) board[s] = [];

  for (const lead of leads) {
    if (board[lead.pipelineStage]) board[lead.pipelineStage].push(lead);
  }

  return NextResponse.json(board);
}
