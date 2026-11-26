"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import ResultView from "@/components/ResultView";
import { getFromHistory } from "@/lib/history";
import type { AnalysisResult } from "@/lib/types";

function Results() {
  const id = useSearchParams().get("id");
  const [r, setR] = useState<AnalysisResult | null | undefined>(undefined);

  useEffect(() => { setR(id ? getFromHistory(id) ?? null : null); }, [id]);

  if (r === undefined) return <p className="text-slate-500">Loading…</p>;
  if (r === null)
    return (
      <div className="card">
        <p>This analysis was not found. History is stored in this browser only.</p>
        <Link href="/analyze" className="btn mt-4">Start a new analysis</Link>
      </div>
    );
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold">Analysis result</h1>
        <Link href="/analyze" className="btn-ghost">New analysis</Link>
      </div>
      <ResultView r={r} />
    </div>
  );
}

export default function ResultsPage() {
  return <Suspense fallback={<p className="text-slate-500">Loading…</p>}><Results /></Suspense>;
}
