"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copyToClipboard } from "@/lib/utils";

export default function EmailPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [email, setEmail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    fetch("/api/leads?sort=leadScore&order=desc").then((r) => r.json()).then((data) => {
      setLeads(data);
      if (data.length) setSelectedId(data[0].id);
    });
  }, []);

  const generate = async () => {
    if (!selectedId) return;
    setLoading(true);
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: selectedId, type: "email" }),
    });
    setEmail(await res.json());
    setLoading(false);
  };

  const handleCopy = (text: string, key: string) => {
    copyToClipboard(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const selected = leads.find((l) => l.id === selectedId);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">Email Generator</h1>
        <p className="text-muted-foreground">Generate personalized cold emails with AI</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Select Lead</label>
            <select
              value={selectedId}
              onChange={(e) => { setSelectedId(e.target.value); setEmail(null); }}
              className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              {leads.map((l) => (
                <option key={l.id} value={l.id}>{l.firstName} {l.lastName} — {l.company.name}</option>
              ))}
            </select>
          </div>
          {selected && (
            <p className="text-sm text-muted-foreground">
              {selected.title} at {selected.company.name} ({selected.company.industry})
            </p>
          )}
          <Button onClick={generate} disabled={loading || !selectedId}>
            <Mail className="h-4 w-4" />
            {loading ? "Generating..." : "Generate Email"}
          </Button>
        </CardContent>
      </Card>

      {email && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Subject Line</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(email.subject, "subject")}>
                {copied === "subject" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent><p className="font-medium">{email.subject}</p></CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Cold Email</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(email.body, "body")}>
                {copied === "body" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent><p className="whitespace-pre-wrap text-sm leading-relaxed">{email.body}</p></CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Follow-up</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(email.followUp, "followup")}>
                {copied === "followup" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent><p className="whitespace-pre-wrap text-sm text-muted-foreground">{email.followUp}</p></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Call to Action</CardTitle></CardHeader>
            <CardContent>
              <p className="text-primary font-medium">{email.cta}</p>
              <Button className="mt-4" variant="outline" onClick={generate} disabled={loading}>
                <RefreshCw className="h-4 w-4" /> Regenerate
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
