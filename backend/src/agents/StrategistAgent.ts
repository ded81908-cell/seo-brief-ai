import Anthropic from "@anthropic-ai/sdk";
import type { ResearchOutput, StrategistOutput } from "../types.js";

const TOOL: Anthropic.Tool = {
  name: "submit_strategy",
  description: "Submit the content strategy for this keyword",
  input_schema: {
    type: "object" as const,
    required: ["research", "titleVariants", "outline", "internalLinkSuggestions"],
    properties: {
      research: { type: "object" },
      titleVariants: {
        type: "array",
        items: { type: "string" },
        minItems: 3,
        maxItems: 3,
        description: "Exactly 3 article title options, each under 65 chars",
      },
      outline: {
        type: "array",
        items: {
          type: "object",
          required: ["h2", "h3s"],
          properties: {
            h2: { type: "string" },
            h3s: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 },
          },
        },
        minItems: 5,
        maxItems: 5,
        description: "Exactly 5 H2 sections, each with 2-4 H3 subsections",
      },
      internalLinkSuggestions: {
        type: "array",
        items: { type: "string" },
        minItems: 3,
        maxItems: 3,
        description: "Exactly 3 anchor text suggestions for internal linking",
      },
    },
  },
};

const SYSTEM = `You are a senior content strategist. Given SEO research data, create a content strategy:
3 compelling title variants (under 65 chars each), a 5-section H2/H3 outline, and 3 internal link anchor suggestions.
Call submit_strategy with your results, echoing the research object unchanged.`;

export async function runStrategistAgent(
  client: Anthropic,
  research: ResearchOutput,
  signal: AbortSignal
): Promise<StrategistOutput> {
  const response = await client.messages.create(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: "any" },
      messages: [
        {
          role: "user",
          content: `SEO Research:\n${JSON.stringify(research, null, 2)}`,
        },
      ],
    },
    { signal }
  );

  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("StrategistAgent: no tool_use block in response");
  }

  return toolUse.input as StrategistOutput;
}
