import OpenAI from "openai";
import type { GeneratedEmail, MeetingPrep } from "@/types";

const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

function getClient() {
  if (!hasOpenAI) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function generateCompanySummary(company: {
  name: string;
  industry?: string | null;
  website?: string | null;
  location?: string | null;
  employeeCount?: string | null;
}): Promise<string> {
  if (!hasOpenAI) {
    return `${company.name} is a leading ${company.industry || "technology"} company headquartered in ${company.location || "the US"}. With approximately ${company.employeeCount || "1,000+"} employees, they focus on digital transformation and enterprise solutions. Recent signals suggest active evaluation of sales automation and AI-powered outreach tools to improve pipeline velocity and rep productivity.`;
  }

  const client = getClient()!;
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `Write a 3-sentence B2B sales research summary for ${company.name} (${company.industry}, ${company.location}, ${company.employeeCount} employees). Focus on sales-relevant insights.`,
      },
    ],
    temperature: 0.7,
  });
  return res.choices[0]?.message?.content || mockCompanySummary(company);
}

export async function generateColdEmail(lead: {
  firstName: string;
  lastName: string;
  title?: string | null;
  company: { name: string; industry?: string | null };
}): Promise<GeneratedEmail> {
  if (!hasOpenAI) return mockColdEmail(lead);

  const client = getClient()!;
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `Generate a personalized cold email for ${lead.firstName} ${lead.lastName}, ${lead.title} at ${lead.company.name}. Return JSON: {"subject":"","body":"","followUp":"","cta":""}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  try {
    return JSON.parse(res.choices[0]?.message?.content || "{}");
  } catch {
    return mockColdEmail(lead);
  }
}

export async function generateLinkedInMessage(lead: {
  firstName: string;
  title?: string | null;
  company: { name: string };
}): Promise<string> {
  if (!hasOpenAI) {
    return `Hi ${lead.firstName}, I noticed your work as ${lead.title || "a leader"} at ${lead.company.name} and would love to connect. I've been following your company's growth in the space — would enjoy exchanging ideas on scaling outbound sales.`;
  }

  const client = getClient()!;
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `Write a LinkedIn connection request (max 300 chars) for ${lead.firstName}, ${lead.title} at ${lead.company.name}. No sales pitch.`,
      },
    ],
    temperature: 0.7,
  });
  return res.choices[0]?.message?.content || mockLinkedIn(lead);
}

export async function generateMeetingPrep(lead: {
  firstName: string;
  lastName: string;
  title?: string | null;
  company: { name: string; industry?: string | null; painPoints?: string | null };
}): Promise<MeetingPrep> {
  if (!hasOpenAI) return mockMeetingPrep(lead);

  const client = getClient()!;
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `Meeting prep for ${lead.firstName} ${lead.lastName} at ${lead.company.name}. Return JSON: {"overview":"","talkingPoints":[],"painPoints":[],"questions":[],"objections":[]}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  try {
    return JSON.parse(res.choices[0]?.message?.content || "{}");
  } catch {
    return mockMeetingPrep(lead);
  }
}

function mockCompanySummary(company: { name: string; industry?: string | null; location?: string | null; employeeCount?: string | null }) {
  return `${company.name} is a leading ${company.industry || "technology"} company based in ${company.location || "the US"} with ${company.employeeCount || "1,000+"} employees. They are actively investing in go-to-market efficiency and evaluating AI-powered sales tools to accelerate pipeline growth.`;
}

function mockColdEmail(lead: { firstName: string; company: { name: string; industry?: string | null } }): GeneratedEmail {
  return {
    subject: `Quick idea for ${lead.company.name}'s sales team`,
    body: `Hi ${lead.firstName},\n\nI noticed ${lead.company.name} has been expanding its ${lead.company.industry || "enterprise"} footprint. Teams at similar companies are using AI to personalize outreach at scale while keeping messages relevant.\n\nWould it be worth a 15-minute call to share what's working for peers in your space?\n\nBest,`,
    followUp: `Hi ${lead.firstName},\n\nJust circling back on my note about sales automation for ${lead.company.name}. Happy to share a quick case study if helpful.\n\nBest,`,
    cta: "Book a 15-minute intro call",
  };
}

function mockLinkedIn(lead: { firstName: string; title?: string | null; company: { name: string } }) {
  return `Hi ${lead.firstName}, I came across your profile and was impressed by your work as ${lead.title || "a leader"} at ${lead.company.name}. Would love to connect and exchange ideas on modern sales strategies.`;
}

function mockMeetingPrep(lead: { firstName: string; company: { name: string; industry?: string | null } }): MeetingPrep {
  return {
    overview: `${lead.company.name} operates in ${lead.company.industry || "technology"} and is evaluating solutions to improve sales efficiency and lead qualification.`,
    talkingPoints: [
      "Current outbound process and team structure",
      "Pain points with lead research and personalization",
      "AI adoption roadmap and budget timeline",
      "Integration with existing CRM stack",
      "Success metrics for Q3/Q4",
    ],
    painPoints: [
      "Manual lead research takes 2+ hours per rep daily",
      "Low email response rates on cold outreach",
      "Difficulty prioritizing high-intent accounts",
    ],
    questions: [
      `What does ${lead.firstName}'s ideal customer profile look like today?`,
      "How are you currently scoring and prioritizing leads?",
      "What tools is the team using for outreach today?",
      "What's the biggest bottleneck in your sales cycle?",
    ],
    objections: [
      "We already have a CRM solution",
      "Not the right time — budget is locked until next quarter",
      "Our team prefers manual, personalized outreach",
    ],
  };
}
