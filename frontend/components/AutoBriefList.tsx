"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface BriefSummary {
  id: string;
  createdAt: string;
  keyword: string;
  industry: string;
  source: string;
}

interface AutoBriefListProps {
  apiKey: string;
  apiUrl: string;
}

export function AutoBriefList({ apiKey, apiUrl }: AutoBriefListProps) {
  const [briefs, setBriefs] = useState<BriefSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<{ generated: number; skipped: number } | null>(null);

  const fetchBriefs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/api/brief?source=auto`, {
        headers: { "x-api-key": apiKey },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as BriefSummary[];
      setBriefs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch briefs");
    } finally {
      setLoading(false);
    }
  }, [apiKey, apiUrl]);

  useEffect(() => {
    void fetchBriefs();
  }, [fetchBriefs]);

  async function handleRunNow() {
    setRunning(true);
    setRunResult(null);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/api/auto-run`, {
        method: "POST",
        headers: { "x-api-key": apiKey },
      });
      if (!res.ok) {
        const body = await res.json() as { error: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const result = await res.json() as { generated: number; skipped: number };
      setRunResult(result);
      await fetchBriefs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Run failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">
          Briefs generated automatically by the keyword discovery system.
        </p>
        <button
          onClick={handleRunNow}
          disabled={running}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {running ? "Running..." : "Run Now"}
        </button>
      </div>

      {runResult && (
        <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-800">
          Run complete: {runResult.generated} generated, {runResult.skipped} skipped.
        </div>
      )}

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : briefs.length === 0 ? (
        <p className="text-sm text-gray-500">
          No auto-generated briefs yet. Click &ldquo;Run Now&rdquo; to generate some.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="pb-2 pr-4 font-medium">Keyword</th>
                <th className="pb-2 pr-4 font-medium">Industry</th>
                <th className="pb-2 pr-4 font-medium">Created</th>
                <th className="pb-2 font-medium">Link</th>
              </tr>
            </thead>
            <tbody>
              {briefs.map((brief) => (
                <tr key={brief.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-2 pr-4 font-medium text-gray-900">{brief.keyword}</td>
                  <td className="py-2 pr-4 text-gray-600">{brief.industry}</td>
                  <td className="py-2 pr-4 text-gray-500">
                    {new Date(brief.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2">
                    <Link
                      href={`/brief/${brief.id}`}
                      className="text-indigo-600 hover:text-indigo-800 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
