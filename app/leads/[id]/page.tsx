"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Building2, Globe, MapPin, Users, Sparkles, Mail, Linkedin, Calendar, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreBadge, Badge } from "@/components/ui/badge";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { formatStage, parseJsonArray, copyToClipboard } from "@/lib/utils";

export default function LeadDetailPage() {
  const { id } = useParams();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState("");
  const [generated, setGenerated] = useState<any>(null);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    fetch(`/api/leads/${id}`).then((r) => r.json()).then(setLead).finally(() => setLoading(false));
  }, [id]);

  const runAI = async (type: string) => {
    setAiLoading(type);
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: id, type }),
    });
    const data = await res.json();
    setGenerated({ type, data });
    if (type === "summary") setLead((prev: any) => ({ ...prev, company: { ...prev.company, aiSummary: data.summary } }));
    setAiLoading("");
  };

  const handleCopy = (text: string, key: string) => {
    copyToClipboard(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  if (loading) return <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)}</div>;
  if (!lead) return <p>Lead not found</p>;

  const painPoints = parseJsonArray(lead.company.painPoints);
  const buyingSignals = parseJsonArray(lead.buyingSignals);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{lead.firstName} {lead.lastName}</h1>
          <p className="text-muted-foreground">{lead.title} at {lead.company.name}</p>
          <div className="flex items-center gap-3 mt-2">
            <ScoreBadge score={lead.leadScore} />
            <Badge>{formatStage(lead.pipelineStage)}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => runAI("email")} disabled={!!aiLoading}><Mail className="h-4 w-4" /> Email</Button>
          <Button variant="outline" onClick={() => runAI("linkedin")} disabled={!!aiLoading}><Linkedin className="h-4 w-4" /> LinkedIn</Button>
          <Button variant="outline" onClick={() => runAI("meeting")} disabled={!!aiLoading}><Calendar className="h-4 w-4" /> Meeting Prep</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Company</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Building2 className="h-3 w-3 text-muted-foreground" /> {lead.company.name}</div>
            <div className="flex items-center gap-2"><Globe className="h-3 w-3 text-muted-foreground" /> {lead.company.website || "—"}</div>
            <div className="flex items-center gap-2"><MapPin className="h-3 w-3 text-muted-foreground" /> {lead.company.location || "—"}</div>
            <div className="flex items-center gap-2"><Users className="h-3 w-3 text-muted-foreground" /> {lead.company.employeeCount || "—"}</div>
            <div>Industry: <span className="text-muted-foreground">{lead.company.industry}</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pain Points</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">{painPoints.map((p, i) => <li key={i} className="text-muted-foreground">• {p}</li>)}</ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Buying Signals</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">{buyingSignals.map((s, i) => <li key={i} className="text-emerald-400/80">• {s}</li>)}</ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI Summary</CardTitle>
          <Button variant="outline" size="sm" onClick={() => runAI("summary")} disabled={!!aiLoading}>
            {aiLoading === "summary" ? "Generating..." : "Regenerate"}
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {lead.company.aiSummary || "Click Regenerate to create an AI company summary."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
        <CardContent>
          <textarea
            defaultValue={lead.notes || ""}
            placeholder="Add notes about this lead..."
            className="w-full min-h-[80px] rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            onBlur={async (e) => {
              await fetch(`/api/leads/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ notes: e.target.value }),
              });
            }}
          />
        </CardContent>
      </Card>

      {generated && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/30">
            <CardHeader>
              <CardTitle>
                {generated.type === "email" && "Generated Email"}
                {generated.type === "linkedin" && "LinkedIn Message"}
                {generated.type === "meeting" && "Meeting Preparation"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {generated.type === "email" && (
                <>
                  <div><strong>Subject:</strong> {generated.data.subject}</div>
                  <div className="whitespace-pre-wrap rounded-lg border p-4 bg-muted/20">{generated.data.body}</div>
                  <div><strong>Follow-up:</strong><p className="whitespace-pre-wrap mt-1 text-muted-foreground">{generated.data.followUp}</p></div>
                  <div><strong>CTA:</strong> {generated.data.cta}</div>
                  <Button size="sm" onClick={() => handleCopy(`${generated.data.subject}\n\n${generated.data.body}`, "email")}>
                    {copied === "email" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy Email
                  </Button>
                </>
              )}
              {generated.type === "linkedin" && (
                <>
                  <p className="whitespace-pre-wrap">{generated.data.message}</p>
                  <Button size="sm" onClick={() => handleCopy(generated.data.message, "linkedin")}>
                    {copied === "linkedin" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy Message
                  </Button>
                </>
              )}
              {generated.type === "meeting" && (
                <div className="space-y-4">
                  <div><h4 className="font-medium">Overview</h4><p className="text-muted-foreground">{generated.data.overview}</p></div>
                  <div><h4 className="font-medium">Talking Points</h4><ul className="list-disc list-inside text-muted-foreground">{generated.data.talkingPoints?.map((p: string, i: number) => <li key={i}>{p}</li>)}</ul></div>
                  <div><h4 className="font-medium">Questions</h4><ul className="list-disc list-inside text-muted-foreground">{generated.data.questions?.map((q: string, i: number) => <li key={i}>{q}</li>)}</ul></div>
                  <div><h4 className="font-medium">Objections</h4><ul className="list-disc list-inside text-muted-foreground">{generated.data.objections?.map((o: string, i: number) => <li key={i}>{o}</li>)}</ul></div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
