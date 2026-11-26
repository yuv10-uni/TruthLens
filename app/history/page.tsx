"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearHistory, loadHistory, removeFromHistory } from "@/lib/history";
import type { AnalysisResult } from "@/lib/types";

export default function HistoryPage() {
  const [items, setItems] = useState<AnalysisResult[] | null>(null);
  useEffect(() => setItems(loadHistory()), []);

  if (items === null) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold">History</h1>
        {items.length > 0 && (
          <button className="btn-ghost" onClick={() => { clearHistory(); setItems([]); }}>Clear all</button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="card">
          <p>No analyses yet. Results you run are saved in this browser only.</p>
          <Link href="/analyze" className="btn mt-4">Analyze news</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id} className="card flex items-start justify-between gap-4">
              <Link href={`/results?id=${r.id}`} className="min-w-0 flex-1">
                <p className="truncate font-medium hover:text-lens">{r.inputPreview}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {r.verdict.label} · {r.verdict.score}/100 · {new Date(r.createdAt).toLocaleString()}
                </p>
              </Link>
              <button
                className="text-sm text-slate-500 hover:text-red-700"
                onClick={() => { removeFromHistory(r.id); setItems(loadHistory()); }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
