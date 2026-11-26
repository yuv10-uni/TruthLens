import { factCheckSearch, hasFactCheck, hasTavily, tavilySearch } from "../search";
import type { ClaimAnalysis, Evidence, ResearchResult } from "../types";

// ---------- AGENT 2: Research Agent ----------
// Searches the web and fact-check databases, collects REAL links only,
// and flags old results. It never invents sources.

const ONE_YEAR_MS = 365 * 24 * 3600 * 1000;

export async function runResearchAgent(
  analysis: ClaimAnalysis,
  ignoreUrl?: string
): Promise<ResearchResult> {
  const notes: string[] = [];
  const providersUsed: string[] = [];
  const raw: Omit<Evidence, "id">[] = [];

  if (!hasTavily() && !hasFactCheck()) {
    notes.push(
      "No search provider is configured on the server, so NO web search was performed. Add TAVILY_API_KEY (and optionally GOOGLE_FACTCHECK_API_KEY) to enable fact-checking."
    );
    return { evidence: [], providersUsed, notes };
  }

  const queries = (analysis.queries.length ? analysis.queries : analysis.claims).slice(0, 3);

  if (hasTavily()) {
    const results = await Promise.allSettled(queries.map((q) => tavilySearch(q)));
    let ok = 0;
    results.forEach((r) => {
      if (r.status === "fulfilled") {
        ok++;
        raw.push(...r.value);
      }
    });
    if (ok > 0) providersUsed.push("Tavily web search");
    if (ok < results.length) notes.push(`Web search failed for ${results.length - ok} of ${results.length} queries.`);
  } else {
    notes.push("Web search is not configured (TAVILY_API_KEY missing).");
  }

  if (hasFactCheck()) {
    const results = await Promise.allSettled(analysis.claims.slice(0, 2).map((c) => factCheckSearch(c)));
    let ok = 0;
    results.forEach((r) => {
      if (r.status === "fulfilled") {
        ok++;
        raw.push(...r.value);
      }
    });
    if (ok > 0) providersUsed.push("Google Fact Check Tools");
    if (ok < results.length) notes.push("Some fact-check lookups failed.");
  }

  // De-duplicate by URL, drop the article being checked, flag outdated items.
  const seen = new Set<string>();
  const evidence: Evidence[] = [];
  const sorted = [...raw].sort((a, b) => (a.kind === "factcheck" ? -1 : 0) - (b.kind === "factcheck" ? -1 : 0));
  for (const e of sorted) {
    if (!e.url || seen.has(e.url) || e.url === ignoreUrl) continue;
    seen.add(e.url);
    const t = e.publishedDate ? Date.parse(e.publishedDate) : NaN;
    const outdated = Number.isFinite(t) && Date.now() - t > ONE_YEAR_MS;
    evidence.push({ ...e, outdated, id: `E${evidence.length + 1}` });
    if (evidence.length >= 12) break;
  }

  if (evidence.length === 0 && providersUsed.length > 0) {
    notes.push("The search ran but returned no relevant results for these claims.");
  }
  if (evidence.some((e) => e.outdated)) {
    notes.push("Some sources are more than a year old and may be outdated.");
  }
  return { evidence, providersUsed, notes };
}
