import { Router } from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import { generateBrief } from "../orchestrator.js";
import { getBriefById, listBriefs } from "../db.js";

export const briefRouter = Router();

const BriefRequestSchema = z.object({
  keyword: z.string().min(2).max(200).trim(),
  industry: z.string().min(2).max(100).trim(),
});

briefRouter.post("/", async (req: Request, res: Response) => {
  const parsed = BriefRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }

  try {
    const brief = await generateBrief(parsed.data);
    res.status(201).json(brief);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: "Brief generation failed", details: message });
  }
});

briefRouter.get("/:id", (req: Request, res: Response) => {
  const brief = getBriefById(req.params.id);
  if (!brief) {
    res.status(404).json({ error: "Brief not found" });
    return;
  }
  res.json(brief);
});

briefRouter.get("/", (_req: Request, res: Response) => {
  res.json(listBriefs());
});
