// Duplicated from backend/src/types.ts — keep in sync
export interface BriefRequest {
  keyword: string;
  industry: string;
}

export interface ResearchOutput {
  keyword: string;
  industry: string;
  searchIntent: "informational" | "navigational" | "transactional" | "commercial";
  intentExplanation: string;
  lsiKeywords: string[];
  difficultyScore: number;
  difficultyRationale: string;
  competitorInsights: string[];
}

export interface OutlineSection {
  h2: string;
  h3s: string[];
}

export interface StrategistOutput {
  research: ResearchOutput;
  titleVariants: [string, string, string];
  outline: OutlineSection[];
  internalLinkSuggestions: [string, string, string];
}

export interface BriefResult {
  id: string;
  createdAt: string;
  keyword: string;
  industry: string;
  research: ResearchOutput;
  strategy: StrategistOutput;
  markdownBrief: string;
  wordCountTarget: number;
  estimatedReadTimeMinutes: number;
}
