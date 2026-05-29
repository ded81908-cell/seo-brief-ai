import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";

export function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const provided = req.headers["x-api-key"];
  const expected = process.env.secretAPI_KEY;

  if (!expected) {
    res.status(500).json({ error: "secretAPI_KEY not configured on server" });
    return;
  }

  if (
    typeof provided !== "string" ||
    provided.length !== expected.length ||
    !timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
  ) {
    res.status(401).json({ error: "Invalid or missing X-API-Key" });
    return;
  }

  next();
}
