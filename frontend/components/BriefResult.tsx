import ReactMarkdown from "react-markdown";
import type { BriefResult } from "@/src/types";

export function BriefResultView({ brief }: { brief: BriefResult }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border p-6 shadow-sm">
        <h1 className="text-2xl font-bold">{brief.keyword}</h1>
        <p className="text-gray-500 text-sm mt-1">
          {brief.industry} · {new Date(brief.createdAt).toLocaleString()}
        </p>
        <div className="mt-4 flex gap-3 flex-wrap">
          <Stat label="Difficulty" value={`${brief.research.difficultyScore}/100`} />
          <Stat label="Intent" value={brief.research.searchIntent} />
          <Stat label="Word Count" value={brief.wordCountTarget.toLocaleString()} />
          <Stat label="Read Time" value={`${brief.estimatedReadTimeMinutes} min`} />
        </div>
      </div>

      {/* Title Variants */}
      <Section title="Title Variants">
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-800">
          {brief.strategy.titleVariants.map((t, i) => <li key={i}>{t}</li>)}
        </ol>
      </Section>

      {/* Outline */}
      <Section title="Content Outline">
        <div className="space-y-4">
          {brief.strategy.outline.map((sec, i) => (
            <div key={i}>
              <p className="font-semibold text-sm">{sec.h2}</p>
              <ul className="ml-4 mt-1 list-disc text-sm text-gray-600 space-y-0.5">
                {sec.h3s.map((h, j) => <li key={j}>{h}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* Internal Link Suggestions */}
      <Section title="Internal Link Suggestions">
        <ul className="list-disc list-inside text-sm text-gray-800 space-y-1">
          {brief.strategy.internalLinkSuggestions.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </Section>

      {/* Full Brief */}
      <Section title="Full Brief">
        <div className="prose prose-sm max-w-none text-gray-800">
          <ReactMarkdown>{brief.markdownBrief}</ReactMarkdown>
        </div>
      </Section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded px-3 py-1.5 text-sm">
      <span className="text-gray-500">{label}: </span>
      <span className="font-medium capitalize">{value}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}
