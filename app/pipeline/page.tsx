"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ScoreBadge } from "@/components/ui/badge";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { PIPELINE_STAGES } from "@/types";

export default function PipelinePage() {
  const [board, setBoard] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const fetchBoard = () => {
    fetch("/api/pipeline").then((r) => r.json()).then(setBoard).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBoard(); }, []);

  const handleDrop = async (stage: string) => {
    if (!draggedId) return;
    await fetch(`/api/leads/${draggedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pipelineStage: stage }),
    });
    setDraggedId(null);
    fetchBoard();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Pipeline</h1>
        <div className="flex gap-4">{Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pipeline</h1>
        <p className="text-muted-foreground">Drag and drop leads between stages</p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const leads = board[stage.value] || [];
          return (
            <div
              key={stage.value}
              className={`min-w-[260px] flex-shrink-0 rounded-xl border-2 ${stage.color} bg-card/40`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(stage.value)}
            >
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-sm">{stage.label}</h3>
                <span className="text-xs text-muted-foreground">{leads.length} leads</span>
              </div>
              <div className="p-2 space-y-2 min-h-[300px] max-h-[calc(100vh-240px)] overflow-y-auto">
                {leads.map((lead) => (
                  <motion.div
                    key={lead.id}
                    layout
                    draggable
                    onDragStart={() => setDraggedId(lead.id)}
                    className="rounded-lg border bg-card p-3 cursor-grab active:cursor-grabbing hover:border-primary/40 transition-colors"
                  >
                    <Link href={`/leads/${lead.id}`} className="font-medium text-sm hover:text-primary">
                      {lead.firstName} {lead.lastName}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">{lead.company.name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground truncate max-w-[140px]">{lead.title}</span>
                      <ScoreBadge score={lead.leadScore} size="sm" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
