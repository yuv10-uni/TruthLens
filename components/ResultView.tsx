import type { AnalysisResult, ClaimStatus, Evidence, VerdictLabel } from "@/lib/types";

const LABEL_STYLE: Record<VerdictLabel, string> = {
  "Likely Credible": "bg-green-100 text-green-900 border-green-300",
  "Likely False": "bg-red-100 text-red-900 border-red-300",
  Misleading: "bg-orange-100 text-orange-900 border-orange-300",
  "Partially True": "bg-yellow-100 text-yellow-900 border-yellow-300",
  Unverified: "bg-slate-100 text-slate-800 border-slate-300",
};
const BAR: Record<VerdictLabel, string> = {
  "Likely Credible": "bg-green-600", "Likely False": "bg-red-600", Misleading: "bg-orange-500",
  "Partially True": "bg-yellow-500", Unverified: "bg-slate-500",
};
const STATUS_TEXT: Record<ClaimStatus, string> = {
  supported: "Supported", contradicted: "Contradicted", mixed: "Mixed evidence", unverified: "Unverified",
};

function EvidenceItem({ e }: { e: Evidence }) {
  return (
    <li className="rounded-md border border-line p-3 text-sm">
      <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-medium text-lens hover:underline">
        {e.title}
      </a>
      <p className="mt-0.5 text-xs text-slate-500">
        {e.domain}
        {e.publishedDate ? ` · ${e.publishedDate.slice(0, 10)}` : ""}
        {e.kind === "factcheck" ? " · fact-check" : ""}
        {e.rating ? ` · rated "${e.rating}"` : ""}
      </p>
      {e.outdated && <p className="mt-1 text-xs font-medium text-orange-700">Possibly outdated (over a year old)</p>}
      <p className="mt-1 text-slate-600">{e.snippet}</p>
    </li>
  );
}

function EvidenceColumn({ title, items, empty }: { title: string; items: Evidence[]; empty: string }) {
  return (
    <div>
      <h3 className="font-serif text-lg font-semibold">{title} ({items.length})</h3>
      {items.length ? <ul className="mt-2 space-y-2">{items.map((e) => <EvidenceItem key={e.id} e={e} />)}</ul> : <p className="mt-2 text-sm text-slate-500">{empty}</p>}
    </div>
  );
}

export default function ResultView({ r }: { r: AnalysisResult }) {
  const { verdict: v, analysis: a, research } = r;
  const ev = research.evidence;
  const supports = ev.filter((e) => e.stance === "supports");
  const contradicts = ev.filter((e) => e.stance === "contradicts");
  const other = ev.filter((e) => e.stance !== "supports" && e.stance !== "contradicts");

  return (
    <div className="space-y-6">
      <section className="card">
        <p className="text-sm text-slate-500">{r.inputPreview}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span className={`rounded-md border px-3 py-1 text-lg font-semibold ${LABEL_STYLE[v.label]}`}>{v.label}</span>
          <div className="min-w-[200px] flex-1">
            <p className="text-sm font-medium">Credibility score: {v.score}/100</p>
            <div className="mt-1 h-2.5 rounded-full bg-slate-200" role="img" aria-label={`Score ${v.score} out of 100`}>
              <div className={`h-2.5 rounded-full ${BAR[v.label]}`} style={{ width: `${v.score}%` }} />
            </div>
          </div>
        </div>
        {(a.aiError || v.aiError) && (
          <p className="mt-4 rounded-md bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
            Fallback mode: the AI model was not used, so parts of this result use simple rules.
            <span className="mt-1 block text-xs">Reason: {a.aiError || v.aiError}</span>
          </p>
        )}
        <h2 className="mt-5 font-serif text-xl font-semibold">Explanation</h2>
        <p className="mt-1 leading-relaxed text-slate-700">{v.explanation}</p>
        {v.limitations.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold">Limitations</h3>
            <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">{v.limitations.map((l, i) => <li key={i}>{l}</li>)}</ul>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="font-serif text-xl font-semibold">Extracted claims</h2>
        <ul className="mt-3 space-y-3">
          {v.claimAssessments.map((c, i) => (
            <li key={i} className="text-sm">
              <p>{c.claim}</p>
              <p className="text-xs text-slate-500"><span className="font-semibold">{STATUS_TEXT[c.status]}</span>{c.note ? ` – ${c.note}` : ""}</p>
            </li>
          ))}
        </ul>
        {(a.entities.length > 0 || a.dates.length > 0) && (
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {a.entities.length > 0 && <p><span className="font-semibold">Entities: </span>{a.entities.join(", ")}</p>}
            {a.dates.length > 0 && <p><span className="font-semibold">Dates: </span>{a.dates.join(", ")}</p>}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <h2 className="font-serif text-xl font-semibold">Clickbait: {a.clickbait.score}/100</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
            {a.clickbait.indicators.length ? a.clickbait.indicators.map((x, i) => <li key={i}>{x}</li>) : <li>No clickbait indicators found.</li>}
          </ul>
        </div>
        <div className="card">
          <h2 className="font-serif text-xl font-semibold">Bias: {a.bias.leaning}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
            {a.bias.indicators.length ? a.bias.indicators.map((x, i) => <li key={i}>{x}</li>) : <li>No bias indicators found.</li>}
          </ul>
        </div>
      </section>

      <section className="card">
        <h2 className="font-serif text-xl font-semibold">Evidence</h2>
        <p className="mt-1 text-sm text-slate-500">
          {research.providersUsed.length ? `Searched with: ${research.providersUsed.join(", ")}.` : "No web search was performed."}
        </p>
        {ev.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No sources were found, so there is no evidence to show. See limitations above.</p>
        ) : (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <EvidenceColumn title="Supporting" items={supports} empty="No supporting sources identified." />
            <EvidenceColumn title="Contradicting" items={contradicts} empty="No contradicting sources identified." />
          </div>
        )}
        {other.length > 0 && (
          <div className="mt-6">
            <EvidenceColumn title="Other sources (neutral or not assessed)" items={other} empty="" />
          </div>
        )}
      </section>
    </div>
  );
}
