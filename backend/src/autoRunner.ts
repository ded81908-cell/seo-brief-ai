import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Anthropic from "@anthropic-ai/sdk";
import { runTopicDiscoveryAgent } from "./agents/TopicDiscoveryAgent.js";
import { generateBrief } from "./orchestrator.js";
import { listBriefs } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, "../../auto-config.json");

interface NicheConfig {
  industry: string;
  theme: string;
}

interface AutoConfig {
  enabled: boolean;
  schedule: string;
  keywordsPerRun: number;
  niches: NicheConfig[];
  avoidDuplicates: boolean;
}

function loadConfig(): AutoConfig {
  const raw = readFileSync(CONFIG_PATH, "utf-8");
  return JSON.parse(raw) as AutoConfig;
}

export async function runAutoGeneration(): Promise<{ generated: number; skipped: number }> {
  const config = loadConfig();

  if (!config.enabled) {
    console.log("[AutoRunner] Auto-generation is disabled in auto-config.json");
    return { generated: 0, skipped: 0 };
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  // Collect existing keywords to avoid duplicates
  const existingKeywords: string[] = config.avoidDuplicates
    ? listBriefs().map((b) => b.keyword)
    : [];

  let generated = 0;
  let skipped = 0;

  for (const niche of config.niches) {
    console.log(`[AutoRunner] Discovering topics for niche: ${niche.industry} / ${niche.theme}`);

    let topics;
    try {
      topics = await runTopicDiscoveryAgent(
        anthropic,
        niche,
        existingKeywords,
        config.keywordsPerRun
      );
    } catch (err) {
      console.error(`[AutoRunner] TopicDiscoveryAgent failed for niche "${niche.industry}":`, err);
      continue;
    }

    console.log(`[AutoRunner] Got ${topics.length} topic suggestions`);

    for (const topic of topics) {
      // Skip if keyword already exists (duplicate check)
      if (config.avoidDuplicates && existingKeywords.includes(topic.keyword)) {
        console.log(`[AutoRunner] Skipping duplicate keyword: "${topic.keyword}"`);
        skipped++;
        continue;
      }

      console.log(`[AutoRunner] Generating brief for: "${topic.keyword}" (${niche.industry})`);
      console.log(`[AutoRunner]   Rationale: ${topic.rationale}`);

      try {
        await generateBrief({ keyword: topic.keyword, industry: niche.industry }, "auto");
        existingKeywords.push(topic.keyword);
        generated++;
        console.log(`[AutoRunner] Brief generated successfully for: "${topic.keyword}"`);
      } catch (err) {
        console.error(`[AutoRunner] Failed to generate brief for "${topic.keyword}":`, err);
        skipped++;
      }
    }
  }

  console.log(`[AutoRunner] Run complete. Generated: ${generated}, Skipped: ${skipped}`);
  return { generated, skipped };
}
