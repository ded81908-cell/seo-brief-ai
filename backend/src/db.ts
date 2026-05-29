import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import type { BriefResult } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "../../briefs.db");
const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS briefs (
    id          TEXT PRIMARY KEY,
    created_at  TEXT NOT NULL,
    keyword     TEXT NOT NULL,
    industry    TEXT NOT NULL,
    data        TEXT NOT NULL
  );
`);

const insertStmt = db.prepare(`
  INSERT INTO briefs (id, created_at, keyword, industry, data)
  VALUES (@id, @createdAt, @keyword, @industry, @data)
`);

const selectStmt = db.prepare(`SELECT data FROM briefs WHERE id = ?`);

const listStmt = db.prepare(`
  SELECT id, created_at, keyword, industry FROM briefs
  ORDER BY created_at DESC LIMIT 50
`);

export function insertBrief(brief: BriefResult): void {
  insertStmt.run({
    id: brief.id,
    createdAt: brief.createdAt,
    keyword: brief.keyword,
    industry: brief.industry,
    data: JSON.stringify(brief),
  });
}

export function getBriefById(id: string): BriefResult | null {
  const row = selectStmt.get(id) as { data: string } | undefined;
  if (!row) return null;
  return JSON.parse(row.data) as BriefResult;
}

export function listBriefs(): { id: string; createdAt: string; keyword: string; industry: string }[] {
  return (listStmt.all() as { id: string; created_at: string; keyword: string; industry: string }[])
    .map((r) => ({ id: r.id, createdAt: r.created_at, keyword: r.keyword, industry: r.industry }));
}
