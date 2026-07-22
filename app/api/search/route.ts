import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  if (!q || q.length < 2) return NextResponse.json([]);

  const [leads, companies] = await Promise.all([
    prisma.lead.findMany({
      where: {
        OR: [
          { firstName: { contains: q } },
          { lastName: { contains: q } },
          { title: { contains: q } },
          { company: { name: { contains: q } } },
        ],
      },
      include: { company: true },
      take: 8,
    }),
    prisma.company.findMany({
      where: { OR: [{ name: { contains: q } }, { industry: { contains: q } }] },
      take: 5,
    }),
  ]);

  const results = [
    ...leads.map((l) => ({
      type: "lead" as const,
      id: l.id,
      title: `${l.firstName} ${l.lastName}`,
      subtitle: `${l.title || ""} at ${l.company.name}`,
    })),
    ...companies.map((c) => ({
      type: "company" as const,
      id: c.id,
      title: c.name,
      subtitle: c.industry || "",
    })),
  ];

  return NextResponse.json(results);
}
