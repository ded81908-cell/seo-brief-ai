import "dotenv/config";
import express from "express";
import cors from "cors";
import cron from "node-cron";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { requireApiKey } from "./middleware/auth.js";
import { briefRouter } from "./routes/brief.js";
import { runAutoGeneration } from "./autoRunner.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/brief", requireApiKey, briefRouter);

// --- Auto-run state ---
interface AutoRunState {
  lastRunAt: string | null;
  lastGenerated: number | null;
  lastSkipped: number | null;
  running: boolean;
}

const autoRunState: AutoRunState = {
  lastRunAt: null,
  lastGenerated: null,
  lastSkipped: null,
  running: false,
};

// POST /api/auto-run — manually trigger auto-generation
app.post("/api/auto-run", requireApiKey, async (_req, res) => {
  if (autoRunState.running) {
    res.status(409).json({ error: "Auto-generation is already running" });
    return;
  }

  autoRunState.running = true;
  try {
    const result = await runAutoGeneration();
    autoRunState.lastRunAt = new Date().toISOString();
    autoRunState.lastGenerated = result.generated;
    autoRunState.lastSkipped = result.skipped;
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: "Auto-generation failed", details: message });
  } finally {
    autoRunState.running = false;
  }
});

// GET /api/auto-run/status — return last run info
app.get("/api/auto-run/status", requireApiKey, (_req, res) => {
  res.json({
    lastRunAt: autoRunState.lastRunAt,
    lastGenerated: autoRunState.lastGenerated,
    lastSkipped: autoRunState.lastSkipped,
    running: autoRunState.running,
  });
});

// --- Cron scheduler ---
function startScheduler() {
  try {
    const configPath = path.join(__dirname, "../../auto-config.json");
    const raw = readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw) as { enabled: boolean; schedule: string };

    if (!config.enabled) {
      console.log("[Scheduler] Auto-generation disabled, skipping cron setup");
      return;
    }

    if (!cron.validate(config.schedule)) {
      console.warn(`[Scheduler] Invalid cron expression "${config.schedule}", skipping scheduler`);
      return;
    }

    cron.schedule(config.schedule, async () => {
      if (autoRunState.running) {
        console.log("[Scheduler] Skipping scheduled run — already running");
        return;
      }
      console.log("[Scheduler] Starting scheduled auto-generation run");
      autoRunState.running = true;
      try {
        const result = await runAutoGeneration();
        autoRunState.lastRunAt = new Date().toISOString();
        autoRunState.lastGenerated = result.generated;
        autoRunState.lastSkipped = result.skipped;
      } catch (err) {
        console.error("[Scheduler] Scheduled run failed:", err);
      } finally {
        autoRunState.running = false;
      }
    });

    console.log(`[Scheduler] Auto-generation scheduled: ${config.schedule}`);
  } catch (err) {
    console.warn("[Scheduler] Could not load auto-config.json, skipping scheduler:", err);
  }
}

app.listen(PORT, () => {
  console.log(`SEO Brief API listening on port ${PORT}`);
  startScheduler();
});
