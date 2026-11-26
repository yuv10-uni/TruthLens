"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToHistory } from "@/lib/history";
import type { AnalysisResult, InputMode } from "@/lib/types";

const MODES: { id: InputMode; label: string; hint: string }[] = [
  { id: "text", label: "Article text", hint: "Paste the full article or a few paragraphs." },
  { id: "headline", label: "Headline", hint: "Type or paste a headline or a single claim." },
  { id: "url", label: "Article URL", hint: "Paste a link. If the site blocks us, paste the text instead." },
];

export default function AnalyzePage() {
  const router = useRouter();
  const [mode, setMode] = useState<InputMode>("text");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      addToHistory(data as AnalysisResult);
      router.push(`/results?id=${(data as AnalysisResult).id}`);
    } catch (e) {
      setError((e as Error).message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const current = MODES.find((m) => m.id === mode)!;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-3xl font-semibold">Analyze news</h1>
      <div className="mt-5 flex gap-2" role="tablist">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => { setMode(m.id); setContent(""); setError(""); }}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium ${mode === m.id ? "border-lens bg-lens text-white" : "border-line bg-white hover:bg-slate-50"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-600">{current.hint}</p>

      {mode === "url" || mode === "headline" ? (
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          type={mode === "url" ? "url" : "text"}
          placeholder={mode === "url" ? "https://example.com/news/story" : "Enter a headline"}
          className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2.5"
        />
      ) : (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
          placeholder="Paste the article here"
          className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2.5"
        />
      )}

      {error && <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      <div className="mt-4 flex items-center gap-4">
        <button className="btn" onClick={submit} disabled={loading || !content.trim()}>
          {loading ? "Analyzing…" : "Analyze"}
        </button>
        {loading && (
          <span className="text-sm text-slate-600">
            Extracting claims, searching for evidence, and judging. This can take up to a minute.
          </span>
        )}
      </div>
    </div>
  );
}
