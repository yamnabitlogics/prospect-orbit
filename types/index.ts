import { PipelineStage } from "@prisma/client";

export type LeadWithCompany = {
  id: string;
  firstName: string;
  lastName: string;
  title: string | null;
  email: string | null;
  linkedinUrl: string | null;
  leadScore: number;
  buyingSignals: string | null;
  notes: string | null;
  pipelineStage: PipelineStage;
  companyId: string;
  company: {
    id: string;
    name: string;
    industry: string | null;
    website: string | null;
    location: string | null;
    employeeCount: string | null;
    painPoints: string | null;
    aiSummary: string | null;
  };
  createdAt: Date;
  updatedAt: Date;
};

export type DashboardStats = {
  totalLeads: number;
  qualifiedLeads: number;
  emailsGenerated: number;
  companies: number;
  pipelineByStage: Record<string, number>;
};

export type GeneratedEmail = {
  subject: string;
  body: string;
  followUp: string;
  cta: string;
};

export type MeetingPrep = {
  overview: string;
  talkingPoints: string[];
  painPoints: string[];
  questions: string[];
  objections: string[];
};

export type SearchResult = {
  type: "lead" | "company";
  id: string;
  title: string;
  subtitle: string;
};

export const PIPELINE_STAGES: { value: PipelineStage; label: string; color: string }[] = [
  { value: "NEW", label: "New", color: "border-blue-500/40" },
  { value: "QUALIFIED", label: "Qualified", color: "border-purple-500/40" },
  { value: "CONTACTED", label: "Contacted", color: "border-yellow-500/40" },
  { value: "MEETING", label: "Meeting", color: "border-green-500/40" },
  { value: "PROPOSAL", label: "Proposal", color: "border-orange-500/40" },
  { value: "WON", label: "Won", color: "border-emerald-500/40" },
  { value: "LOST", label: "Lost", color: "border-gray-500/40" },
];
