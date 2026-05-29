"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const STEPS = ["Researching keyword...", "Building strategy...", "Formatting brief..."];

interface BriefFormProps {
  apiKey: string;
  apiUrl: string;
}

export function BriefForm({ apiKey, apiUrl }: BriefFormProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [industry, setIndustry] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStep(0);

    // Simulate step progression while waiting (~5s each)
    const stepTimer = setInterval(() => {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 5000);

    try {
      const res = await fetch(`${apiUrl}/api/brief`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey,
        },
        body: JSON.stringify({ keyword, industry }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }

      const brief = await res.json() as { id: string };
      router.push(`/brief/${brief.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      clearInterval(stepTimer);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="keyword">
          Target Keyword
        </label>
        <input
          id="keyword"
          type="text"
          required
          minLength={2}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder='e.g. "content marketing for SaaS"'
          className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="industry">
          Industry
        </label>
        <input
          id="industry"
          type="text"
          required
          minLength={2}
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder='e.g. "B2B Software"'
          className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && (
        <div className="space-y-2">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  i < step ? "bg-green-500" : i === step ? "bg-blue-500 animate-pulse" : "bg-gray-300"
                }`}
              />
              <span className={i <= step ? "text-gray-800" : "text-gray-400"}>{label}</span>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white
                   hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Generating..." : "Generate SEO Brief"}
      </button>
    </form>
  );
}
