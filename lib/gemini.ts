// Small wrapper around the Gemini REST API. Runs on the server only.
// Never throws: returns { data: null, error } so callers can fall back and explain why.
export async function geminiJSON<T>(prompt: string): Promise<{ data: T | null; error?: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { data: null, error: "GEMINI_API_KEY is not set on the server (add it in Vercel and redeploy)." };
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );
    if (!res.ok) {
      let detail = "";
      try {
        detail = (await res.json())?.error?.message ?? "";
      } catch {
        /* ignore */
      }
      console.error("Gemini error", res.status, detail);
      return { data: null, error: `Gemini returned HTTP ${res.status} (model: ${model}). ${String(detail).slice(0, 200)}`.trim() };
    }
    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { data: null, error: "Gemini returned an empty response (it may have been blocked by a safety filter)." };
    return { data: JSON.parse(text) as T };
  } catch (err) {
    console.error("Gemini call failed", err);
    return { data: null, error: `Gemini call failed: ${(err as Error).message}` };
  }
}
