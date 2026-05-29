"use client";

import { useState } from "react";
import { BriefForm } from "@/components/BriefForm";
import { AutoBriefList } from "@/components/AutoBriefList";

type Tab = "generate" | "auto";

export default function HomePage() {
  const apiKey = process.env.NEXT_PUBLIC_secretAPI_KEY ?? "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

  const [activeTab, setActiveTab] = useState<Tab>("generate");

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6">
          <button
            onClick={() => setActiveTab("generate")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "generate"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Generate Brief
          </button>
          <button
            onClick={() => setActiveTab("auto")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "auto"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Auto-generated
          </button>
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === "generate" ? (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Generate a Content Brief</h2>
            <p className="text-gray-500 text-sm mt-1">
              Enter a keyword and industry. Three AI agents will research, strategise, and deliver
              a complete SEO brief in about 15 seconds.
            </p>
          </div>
          <BriefForm apiKey={apiKey} apiUrl={apiUrl} />
        </div>
      ) : (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Auto-generated Briefs</h2>
          </div>
          <AutoBriefList apiKey={apiKey} apiUrl={apiUrl} />
        </div>
      )}
    </div>
  );
}
