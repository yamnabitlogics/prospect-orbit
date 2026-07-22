"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { SearchResult } from "@/types";

export function Header() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (q.length < 2) { setResults([]); setOpen(false); return; }
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setResults(data);
    setOpen(true);
  };

  return (
    <header className="flex h-16 items-center border-b border-border bg-card px-6">
      <div className="relative w-full max-w-lg">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search leads, companies..."
          className="pl-9"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
        />
        {open && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-card shadow-xl">
            {results.map((r) => (
              <Link
                key={`${r.type}-${r.id}`}
                href={r.type === "lead" ? `/leads/${r.id}` : `/leads`}
                className="block px-4 py-2 hover:bg-accent text-sm"
                onClick={() => setOpen(false)}
              >
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.subtitle}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
