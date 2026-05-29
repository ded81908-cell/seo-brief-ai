import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "crypto";
import { runResearchAgent } from "./agents/ResearchAgent.js";
import { runStrategistAgent } from "./agents/StrategistAgent.js";
import { runDeliveryAgent } from "./agents/DeliveryAgent.js";
import { insertBrief } from "./db.js";
import type { BriefSource } from "./db.js";
import type { BriefRequest, BriefResult } from "./types.js";

const AGENT_TIMEOUT_MS = 45_000;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      controller.signal.addEventListener("abort", () =>
        reject(new Error(`${label} timed out after ${ms}ms`))
      )
    ),
  ]).finally(() => clearTimeout(timer)) as Promise<T>;
}

export async function generateBrief(request: BriefRequest, source: BriefSource = "manual"): Promise<BriefResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AGENT_TIMEOUT_MS * 3);

  try {
    const research = await withTimeout(
      runResearchAgent(anthropic, request, controller.signal),
      AGENT_TIMEOUT_MS,
      "ResearchAgent"
    );

    const strategy = await withTimeout(
      runStrategistAgent(anthropic, research, controller.signal),
      AGENT_TIMEOUT_MS,
      "StrategistAgent"
    );

    const delivery = await withTimeout(
      runDeliveryAgent(anthropic, strategy, controller.signal),
      AGENT_TIMEOUT_MS,
      "DeliveryAgent"
    );

    const brief: BriefResult = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      keyword: request.keyword,
      industry: request.industry,
      research,
      strategy,
      markdownBrief: delivery.markdownBrief,
      wordCountTarget: delivery.wordCountTarget,
      estimatedReadTimeMinutes: delivery.estimatedReadTimeMinutes,
    };

    insertBrief(brief, source);
    return brief;
  } finally {
    clearTimeout(timer);
  }
}
