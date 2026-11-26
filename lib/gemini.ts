// Small wrapper around the Gemini REST API. Runs on the server only.
// Never throws: returns { data: null, error } so callers can fall back and explain why.
//
// Overloads (HTTP 429/500/503) are common on free tiers, so we:
//  1. try the main model, retry once after a short pause
//  2. then try a backup model (GEMINI_FALLBACK_MODEL, default gemini-3.5-flash-lite)

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Attempt<T> = { data?: T; error?: string; retryable: boolean };

async function callModel<T>(model: string, key: string, prompt: string): Promise<Attempt<T>> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    if (!res.ok) {
      let detail = "";
      try {
        detail = (await res.json())?.error?.message ?? "";
      } catch {
        /* ignore */
      }
      console.error("Gemini error", res.status, model, detail);
      return {
        error: `Gemini returned HTTP ${res.status} (model: ${model}). ${String(detail).slice(0, 200)}`.trim(),
        retryable: RETRYABLE.has(res.status),
      };
    }
    const json = await res.json();
    const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return { error: `Gemini returned an empty response (model: ${model}); it may have been blocked by a safety filter.`, retryable: false };
    }
    return { data: JSON.parse(text) as T, retryable: false };
  } catch (err) {
    console.error("Gemini call failed", model, err);
    return { error: `Gemini call failed (model: ${model}): ${(err as Error).message}`, retryable: true };
  }
}

export async function geminiJSON<T>(prompt: string): Promise<{ data: T | null; error?: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { data: null, error: "GEMINI_API_KEY is not set on the server (add it in Vercel and redeploy)." };

  const main = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const backup = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

  let last = await callModel<T>(main, key, prompt);
  if (last.data) return { data: last.data };

  if (last.retryable) {
    await sleep(1200);
    last = await callModel<T>(main, key, prompt);
    if (last.data) return { data: last.data };
  }

  if (last.retryable && backup !== main) {
    const second = await callModel<T>(backup, key, prompt);
    if (second.data) return { data: second.data };
    return { data: null, error: `${last.error} Backup model also failed: ${second.error}` };
  }
  return { data: null, error: last.error };
}

export const hasGemini = () => Boolean(process.env.GEMINI_API_KEY);
