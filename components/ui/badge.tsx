import { cn, getScoreColor } from "@/lib/utils";

export function ScoreBadge({ score, size = "md" }: { score: number; size?: "sm" | "md" }) {
  const sizes = { sm: "text-xs px-1.5 py-0.5", md: "text-sm px-2 py-1" };
  return (
    <span className={cn("inline-flex rounded-full font-semibold", getScoreColor(score), sizes[size])}>
      {score}
    </span>
  );
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium", className)}>
      {children}
    </span>
  );
}
