import { fetchArticleText } from "../article";
import type { AnalysisResult, InputMode } from "../types";
import { runClaimAnalyzer } from "./claimAnalyzer";
import { runResearchAgent } from "./researchAgent";
import { runVerdictAgent } from "./verdictAgent";

// ---------- ORCHESTRATOR ----------
// Runs the three agents in order: Claim Analyzer -> Research Agent -> Verdict Agent.
export async function runTruthLens(mode: InputMode, content: string): Promise<AnalysisResult> {
  let text = content.trim();
  let sourceUrl: string | undefined;
  let inputPreview = text.slice(0, 160);

  if (mode === "url") {
    const article = await fetchArticleText(text);
    sourceUrl = text;
    text = article.title ? `${article.title}. ${article.text}` : article.text;
    inputPreview = article.title || sourceUrl;
  }

  const analysis = await runClaimAnalyzer(text);
  const research = await runResearchAgent(analysis, sourceUrl);
  const verdict = await runVerdictAgent(analysis, research);

  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    inputMode: mode,
    inputPreview,
    sourceUrl,
    analysis,
    research,
    verdict,
  };
}
