import type { Evidence } from "./types";

type Raw = Omit<Evidence, "id">;

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
};

export const hasTavily = () => Boolean(process.env.TAVILY_API_KEY);
export const hasFactCheck = () => Boolean(process.env.GOOGLE_FACTCHECK_API_KEY);

// Web search via Tavily (free tier available).
export async function tavilySearch(query: string): Promise<Raw[]> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return [];
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ query, max_results: 5, search_depth: "basic" }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Tavily HTTP ${res.status}`);
  const data = await res.json();
  return (data.results ?? []).map((r: any) => ({
    title: String(r.title ?? r.url),
    url: String(r.url),
    domain: domainOf(String(r.url)),
    snippet: String(r.content ?? "").slice(0, 400),
    kind: "search" as const,
    publishedDate: r.published_date ? String(r.published_date) : undefined,
  }));
}

// Published fact-checks via Google Fact Check Tools API (free).
export async function factCheckSearch(query: string): Promise<Raw[]> {
  const key = process.env.GOOGLE_FACTCHECK_API_KEY;
  if (!key) return [];
  const url =
    "https://factchecktools.googleapis.com/v1alpha1/claims:search?pageSize=5&languageCode=en&query=" +
    encodeURIComponent(query.slice(0, 250)) +
    "&key=" +
    key;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`FactCheck HTTP ${res.status}`);
  const data = await res.json();
  const out: Raw[] = [];
  for (const c of data.claims ?? []) {
    for (const r of c.claimReview ?? []) {
      out.push({
        title: String(r.title ?? c.text ?? "Fact check"),
        url: String(r.url),
        domain: domainOf(String(r.url)),
        snippet: `Claim: ${String(c.text ?? "").slice(0, 250)}`,
        kind: "factcheck",
        publishedDate: r.reviewDate ? String(r.reviewDate) : undefined,
        rating: r.textualRating ? String(r.textualRating) : undefined,
      });
    }
  }
  return out;
}
