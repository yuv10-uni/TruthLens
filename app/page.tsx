import Link from "next/link";

const agents = [
  { name: "Claim Analyzer", text: "Pulls out the checkable claims, names, and dates, and flags sensational headlines and loaded language." },
  { name: "Research Agent", text: "Searches the web and fact-check databases, keeps real links only, and marks old sources as possibly outdated." },
  { name: "Verdict Agent", text: "Weighs the evidence, gives a credibility score out of 100, and explains the result. It says so when evidence is thin." },
];

export default function Home() {
  return (
    <div>
      <section className="py-10">
        <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
          Check a news story before you share it.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          Paste an article, a headline, or a link. TruthLens extracts the claims, looks for
          supporting and contradicting evidence online, and shows you the sources.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/analyze" className="btn">Analyze news</Link>
          <Link href="/history" className="btn-ghost">View history</Link>
        </div>
      </section>
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {agents.map((a) => (
          <div key={a.name} className="card">
            <h2 className="font-serif text-lg font-semibold">{a.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{a.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
