// Fetches a news URL on the server and extracts readable text (simple, no extra libraries).
export async function fetchArticleText(raw: string): Promise<{ title: string; text: string }> {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new Error("Please enter a valid URL starting with http:// or https://");
  }
  if (!/^https?:$/.test(u.protocol)) throw new Error("Only http and https links are supported.");
  const h = u.hostname;
  if (
    h === "localhost" ||
    h.endsWith(".local") ||
    h.startsWith("[") ||
    /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)
  ) {
    throw new Error("That address is not allowed.");
  }

  let html: string;
  try {
    const res = await fetch(u, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; TruthLensBot/1.0)" },
      signal: AbortSignal.timeout(10000),
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = (await res.text()).slice(0, 600000);
  } catch (e) {
    throw new Error(
      `Could not open that page (${(e as Error).message}). Paste the article text instead.`
    );
  }

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const text = html
    .replace(/<(script|style|noscript|nav|footer|header|aside|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length < 200) {
    throw new Error("Could not extract enough text from that page. Paste the article text instead.");
  }
  return { title, text: text.slice(0, 8000) };
}
