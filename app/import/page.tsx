"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Download, CheckCircle, Database, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ImportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [clearing, setClearing] = useState(false);

  const loadDemo = async () => {
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/import/demo", { method: "POST" });
    const data = await res.json();
    setResult(data);
    setLoading(false);
    if (data.imported > 0) setTimeout(() => router.push("/leads"), 2000);
  };

  const clearData = async () => {
    if (!confirm("Clear all data? This cannot be undone.")) return;
    setClearing(true);
    await fetch("/api/import/demo", { method: "DELETE" });
    setResult(null);
    setClearing(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Import Leads</h1>
        <p className="text-muted-foreground">Load realistic demo data — no CSV file needed</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Database className="h-5 w-5" /> Sales Navigator Demo Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Click below to automatically insert ~40 realistic demo leads from companies like Microsoft, Google, HubSpot, Salesforce, Adobe, Oracle, Shopify, Stripe, Atlassian, and Zoom.
          </p>
          <p className="text-sm text-muted-foreground">
            For the full dataset (50 companies, 100 leads), run <code className="bg-muted px-1 rounded">npm run db:seed</code> in your terminal.
          </p>

          <Button onClick={loadDemo} disabled={loading} size="lg" className="w-full">
            <Download className="h-4 w-4" />
            {loading ? "Loading Demo Data..." : "Load Demo Sales Navigator Data"}
          </Button>

          <Button variant="outline" onClick={clearData} disabled={clearing} className="w-full text-destructive">
            <Trash2 className="h-4 w-4" /> Clear All Data
          </Button>
        </CardContent>
      </Card>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className={result.skipped ? "border-yellow-500/30" : "border-emerald-500/30"}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className={`h-6 w-6 ${result.skipped ? "text-yellow-400" : "text-emerald-400"}`} />
                  <div>
                    <p className="font-semibold">{result.message || (result.skipped ? "Data already exists" : "Import complete!")}</p>
                    {result.imported > 0 && <p className="text-sm text-muted-foreground">Redirecting to leads...</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
