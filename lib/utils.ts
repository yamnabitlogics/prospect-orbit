import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { PipelineStage } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatStage(stage: PipelineStage): string {
  return stage.charAt(0) + stage.slice(1).toLowerCase();
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400 bg-emerald-400/10";
  if (score >= 60) return "text-yellow-400 bg-yellow-400/10";
  if (score >= 40) return "text-orange-400 bg-orange-400/10";
  return "text-red-400 bg-red-400/10";
}

export function parseJsonArray(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function copyToClipboard(text: string) {
  if (typeof navigator !== "undefined") {
    navigator.clipboard.writeText(text);
  }
}
