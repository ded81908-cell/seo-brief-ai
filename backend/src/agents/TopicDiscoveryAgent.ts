import Anthropic from "@anthropic-ai/sdk";

export interface NicheConfig {
  industry: string;
  theme: string;
}

export interface TopicSuggestion {
  keyword: string;
  rationale: string;
}

const TOOL: Anthropic.Tool = {
  name: "submit_topics",
  description: "Submit keyword topic suggestions for SEO content briefs",
  input_schema: {
    type: "object" as const,
    required: ["topics"],
    properties: {
      topics: {
        type: "array",
        items: {
          type: "object",
          required: ["keyword", "rationale"],
          properties: {
            keyword: { type: "string" },
            rationale: { type: "string" },
          },
        },
      },
    },
  },
};

export async function runTopicDiscoveryAgent(
  client: Anthropic,
  niche: NicheConfig,
  existingKeywords: string[],
  count: number,
  signal?: AbortSignal
): Promise<TopicSuggestion[]> {
  const systemPrompt = `You are a keyword research strategist. Given an industry and theme, suggest ${count} high-opportunity, low-competition keyword ideas for SEO content briefs. Avoid keywords already in the provided list.`;

  const userMessage = [
    `Industry: "${niche.industry}"`,
    `Theme: "${niche.theme}"`,
    `Number of keywords to suggest: ${count}`,
    existingKeywords.length > 0
      ? `Already used keywords (avoid these): ${existingKeywords.join(", ")}`
      : "No existing keywords to avoid.",
  ].join("\n");

  const response = await client.messages.create(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      tools: [TOOL],
      tool_choice: { type: "any" },
      messages: [{ role: "user", content: userMessage }],
    },
    signal ? { signal } : undefined
  );

  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("TopicDiscoveryAgent: no tool_use block in response");
  }

  const input = toolUse.input as { topics: TopicSuggestion[] };
  return input.topics;
}
