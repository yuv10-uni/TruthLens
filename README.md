# TruthLens – AI Fake News Detection Agent

TruthLens checks a headline, article, or URL. Three lightweight logical agents, run in order by one orchestrator, produce a credibility score, a verdict, and a list of real sources.

| Agent | File | Job |
|---|---|---|
| Claim Analyzer | `lib/agents/claimAnalyzer.ts` | Extracts claims, entities, dates; detects clickbait and bias; writes search queries |
| Research Agent | `lib/agents/researchAgent.ts` | Searches the web and fact-check databases; keeps real links only; flags outdated sources |
| Verdict Agent | `lib/agents/verdictAgent.ts` | Weighs evidence; score 0-100; label; explanation |
| Orchestrator | `lib/agents/orchestrator.ts` | Runs the three agents in order |

Only **two Gemini calls** are made per analysis (Agent 1 and Agent 3). Agent 2 uses search APIs, not an LLM.

**Stack:** Next.js 14 (App Router) + TypeScript, Tailwind CSS, Next.js API route, Gemini API, Tavily search, Google Fact Check Tools API, browser localStorage for history.

## 1. API keys (all have free tiers; all are optional)

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to get it | What it does |
|---|---|---|
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey | AI claim analysis and verdict |
| `TAVILY_API_KEY` | https://tavily.com | Web search for evidence |
| `GOOGLE_FACTCHECK_API_KEY` | Google Cloud Console: enable "Fact Check Tools API", create an API key | Published fact-checks |

Keys are read only in server code (`lib/`, `app/api/`) and never sent to the browser.

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # then add your keys
npm run dev
```
Open http://localhost:3000. Use `npm run build && npm start` to test a production build.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Go to https://vercel.com/new and import the repository (framework is detected as Next.js; no extra config needed).
3. Under **Environment Variables**, add `GEMINI_API_KEY`, `TAVILY_API_KEY`, and optionally `GOOGLE_FACTCHECK_API_KEY` (and `GEMINI_MODEL` if you want another model).
4. Click **Deploy**. Redeploy after changing environment variables.

Nothing is written to the server disk. History lives in the visitor's browser localStorage.

## 4. Behaviour when something is missing

- **No Gemini key, or Gemini fails:** Agent 1 uses simple rules (regex clickbait and loaded-word detection). Agent 3 trusts only explicit fact-checker ratings. Results show a "fallback mode" banner.
- **No search key, or search fails:** No search is performed and the app says so. The verdict is **Unverified**.
- **No results found:** Verdict is **Unverified** and the explanation says evidence is insufficient.
- **Only one source domain found:** The app will not give a confident "Likely Credible" or "Likely False".
- Sources shown are always links returned by the search APIs. The AI refers to evidence only by ID, so it cannot add links.

## 5. Limits to know about

- URL mode uses a simple text extractor; some sites block it or need JavaScript. Paste the text instead.
- The Gemini and Tavily free tiers have rate limits. The API route has no rate limiting of its own, so add one before making a public deployment widely known.
- Verdicts are estimates, not rulings.

## Project structure

```
app/            pages (home, analyze, results, history) + app/api/analyze/route.ts
components/     ResultView.tsx
lib/            agents/, gemini.ts, search.ts, article.ts, history.ts, types.ts
```
