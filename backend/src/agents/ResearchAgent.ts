import Anthropic from "@anthropic-ai/sdk";
import type { BriefRequest, ResearchOutput } from "../types.js";

const TOOL: Anthropic.Tool = {
  name: "submit_research",
  description: "Submit SEO keyword research results",
  input_schema: {
    type: "object" as const,
    required: [
      "keyword", "industry", "searchIntent", "intentExplanation",
      "lsiKeywords", "difficultyScore", "difficultyRationale", "competitorInsights"
    ],
    properties: {
      keyword: { type: "string" },
      industry: { type: "string" },
      searchIntent: { type: "string", enum: ["informational", "navigational", "transactional", "commercial"] },
      intentExplanation: { type: "string" },
      lsiKeywords: { type: "array", items: { type: "string" }, minItems: 10, maxItems: 10 },
      difficultyScore: { type: "number", minimum: 1, maximum: 100 },
      difficultyRationale: { type: "string" },
      competitorInsights: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 3 },
    },
  },
};

const SYSTEM = `You are an SEO research specialist. Analyse the given keyword and industry.
Identify search intent, extract exactly 10 LSI keywords, estimate keyword difficulty (1-100),
and provide 3 competitor content observations. Call submit_research with your findings.`;

export async function runResearchAgent(
  client: Anthropic,
  input: BriefRequest,
  signal: AbortSignal
): Promise<ResearchOutput> {
  const response = await client.messages.create(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: "any" },
      messages: [
        {
          role: "user",
          content: `Keyword: "${input.keyword}"\nIndustry: "${input.industry}"`,
        },
      ],
    },
    { signal }
  );

  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("ResearchAgent: no tool_use block in response");
  }

  return toolUse.input as ResearchOutput;
}
