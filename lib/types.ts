export type VerdictLabel =
  | "Likely Credible"
  | "Likely False"
  | "Misleading"
  | "Partially True"
  | "Unverified";

export const VERDICT_LABELS: VerdictLabel[] = [
  "Likely Credible",
  "Likely False",
  "Misleading",
  "Partially True",
  "Unverified",
];

export type InputMode = "text" | "headline" | "url";
export type Stance = "supports" | "contradicts" | "neutral";
export type ClaimStatus = "supported" | "contradicted" | "mixed" | "unverified";

export interface ClaimAnalysis {
  claims: string[];
  entities: string[];
  dates: string[];
  clickbait: { score: number; indicators: string[] }; // score 0-100
  bias: { leaning: string; indicators: string[] };
  queries: string[];
  mode: "ai" | "fallback";
  aiError?: string; // why the AI model was not used, if it was not
}

export interface Evidence {
  id: string; // E1, E2, ...
  title: string;
  url: string;
  domain: string;
  snippet: string;
  kind: "search" | "factcheck";
  publishedDate?: string;
  rating?: string; // fact-check rating text, e.g. "False"
  outdated?: boolean;
  stance?: Stance;
}

export interface ResearchResult {
  evidence: Evidence[];
  providersUsed: string[];
  notes: string[]; // honest notes: what was / was not searched, failures
}

export interface ClaimAssessment {
  claim: string;
  status: ClaimStatus;
  note: string;
}

export interface Verdict {
  label: VerdictLabel;
  score: number; // 0-100
  explanation: string;
  claimAssessments: ClaimAssessment[];
  limitations: string[];
  mode: "ai" | "fallback";
  aiError?: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  inputMode: InputMode;
  inputPreview: string;
  sourceUrl?: string;
  analysis: ClaimAnalysis;
  research: ResearchResult;
  verdict: Verdict;
}
