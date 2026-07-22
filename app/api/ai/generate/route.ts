import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateColdEmail, generateCompanySummary, generateLinkedInMessage, generateMeetingPrep } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const { leadId, type } = await req.json();

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { company: true },
  });
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  if (type === "summary") {
    const summary = await generateCompanySummary(lead.company);
    await prisma.company.update({
      where: { id: lead.companyId },
      data: { aiSummary: summary },
    });
    return NextResponse.json({ summary });
  }

  if (type === "email") {
    const email = await generateColdEmail(lead);
    const saved = await prisma.email.create({
      data: {
        leadId: lead.id,
        subject: email.subject,
        body: email.body,
        type: "cold",
        cta: email.cta,
      },
    });
    await prisma.activity.create({
      data: { leadId: lead.id, type: "email", title: "Cold email generated", description: email.subject },
    });
    return NextResponse.json({ ...email, id: saved.id });
  }

  if (type === "linkedin") {
    const message = await generateLinkedInMessage(lead);
    return NextResponse.json({ message });
  }

  if (type === "meeting") {
    const prep = await generateMeetingPrep(lead);
    return NextResponse.json(prep);
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
