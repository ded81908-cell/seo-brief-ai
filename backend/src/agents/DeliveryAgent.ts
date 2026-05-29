import Anthropic from "@anthropic-ai/sdk";
import type { StrategistOutput } from "../types.js";

interface DeliveryOutput {
  markdownBrief: string;
  wordCountTarget: number;
  estimatedReadTimeMinutes: number;
}

const TOOL: Anthropic.Tool = {
  name: "submit_brief",
  description: "Submit the final formatted SEO content brief",
  input_schema: {
    type: "object" as const,
    required: ["markdownBrief", "wordCountTarget", "estimatedReadTimeMinutes"],
    properties: {
      markdownBrief: {
        type: "string",
        description: "Complete Markdown brief document (minimum 300 chars)",
      },
      wordCountTarget: {
        type: "number",
        minimum: 500,
        maximum: 10000,
        description: "Recommended article word count",
      },
      estimatedReadTimeMinutes: {
        type: "number",
        minimum: 1,
        maximum: 60,
        description: "Estimated read time (wordCountTarget / 238, rounded up)",
      },
    },
  },
};

const SYSTEM = `You are a content delivery specialist. Given a full SEO strategy, produce a polished content brief.

The markdownBrief MUST include:
1. YAML front-matter (keyword, industry, difficulty, intent)
2. ## Overview
3. ## Target Audience
4. ## Recommended Titles (all 3 variants as a numbered list)
5. ## Content Outline (all 5 H2 sections with their H3 subsections)
6. ## LSI Keywords (table: Keyword | Usage Suggestion)
7. ## Internal Linking Suggestions
8. ## Competitor Insights
9. ## SEO Checklist

Call submit_brief with the completed brief.`;

export async function runDeliveryAgent(
  client: Anthropic,
  strategy: StrategistOutput,
  signal: AbortSignal
): Promise<DeliveryOutput> {
  const response = await client.messages.create(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: "any" },
      messages: [
        {
          role: "user",
          content: `Strategy data:\n${JSON.stringify(strategy, null, 2)}`,
        },
      ],
    },
    { signal }
  );

  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("DeliveryAgent: no tool_use block in response");
  }

  const output = toolUse.input as DeliveryOutput;
  if (!output.markdownBrief || output.markdownBrief.length < 300) {
    throw new Error("DeliveryAgent: markdownBrief too short");
  }

  return output;
}
