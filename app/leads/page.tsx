"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpDown, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScoreBadge, Badge } from "@/components/ui/badge";
import { TableSkeleton } from "@/components/ui/skeleton";
import { formatStage } from "@/lib/utils";
import { PIPELINE_STAGES } from "@/types";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("ALL");
  const [sort, setSort] = useState("leadScore");
  const [order, setOrder] = useState("desc");

  const fetchLeads = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ search, stage, sort, order });
    fetch(`/api/leads?${params}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to fetch leads");
        return r.json();
      })
      .then(setLeads)
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, [search, stage, sort, order]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const toggleSort = (field: string) => {
    if (sort === field) setOrder(order === "desc" ? "asc" : "desc");
    else { setSort(field); setOrder("desc"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Leads</h1>
          <p className="text-muted-foreground">{leads.length} leads</p>
        </div>
        <Link href="/import"><Button>Import Demo Data</Button></Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input placeholder="Search name, company, industry..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
        <select value={stage} onChange={(e) => setStage(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
          <option value="ALL">All Stages</option>
          {PIPELINE_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {loading ? (
        <TableSkeleton />
      ) : leads.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-muted-foreground mb-4">No leads found. Load demo data to get started.</p>
          <Link href="/import" className="text-primary hover:underline">Go to Import</Link>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                <th className="p-4 cursor-pointer" onClick={() => toggleSort("name")}>Name <ArrowUpDown className="inline h-3 w-3" /></th>
                <th className="p-4 cursor-pointer" onClick={() => toggleSort("company")}>Company</th>
                <th className="p-4">Industry</th>
                <th className="p-4">Title</th>
                <th className="p-4 cursor-pointer" onClick={() => toggleSort("leadScore")}>Score</th>
                <th className="p-4 cursor-pointer" onClick={() => toggleSort("stage")}>Stage</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead, i) => (
                <motion.tr key={lead.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b hover:bg-accent/30">
                  <td className="p-4 font-medium">{lead.firstName} {lead.lastName}</td>
                  <td className="p-4">{lead.company.name}</td>
                  <td className="p-4 text-muted-foreground">{lead.company.industry}</td>
                  <td className="p-4 text-muted-foreground">{lead.title}</td>
                  <td className="p-4"><ScoreBadge score={lead.leadScore} size="sm" /></td>
                  <td className="p-4"><Badge>{formatStage(lead.pipelineStage)}</Badge></td>
                  <td className="p-4">
                    <Link href={`/leads/${lead.id}`}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
