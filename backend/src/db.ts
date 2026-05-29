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
    source      TEXT NOT NULL DEFAULT 'manual',
    data        TEXT NOT NULL
  );
`);

// Graceful migration: add source column if it doesn't exist yet
try {
  db.exec(`ALTER TABLE briefs ADD COLUMN source TEXT NOT NULL DEFAULT 'manual'`);
} catch {
  // Column already exists — ignore
}

const insertStmt = db.prepare(`
  INSERT INTO briefs (id, created_at, keyword, industry, source, data)
  VALUES (@id, @createdAt, @keyword, @industry, @source, @data)
`);

const selectStmt = db.prepare(`SELECT data FROM briefs WHERE id = ?`);

const listStmt = db.prepare(`
  SELECT id, created_at, keyword, industry, source FROM briefs
  ORDER BY created_at DESC LIMIT 50
`);

const listBySourceStmt = db.prepare(`
  SELECT id, created_at, keyword, industry, source FROM briefs
  WHERE source = ?
  ORDER BY created_at DESC LIMIT 50
`);

export type BriefSource = "manual" | "auto";

export interface BriefSummary {
  id: string;
  createdAt: string;
  keyword: string;
  industry: string;
  source: BriefSource;
}

export function insertBrief(brief: BriefResult, source: BriefSource = "manual"): void {
  insertStmt.run({
    id: brief.id,
    createdAt: brief.createdAt,
    keyword: brief.keyword,
    industry: brief.industry,
    source,
    data: JSON.stringify(brief),
  });
}

export function getBriefById(id: string): BriefResult | null {
  const row = selectStmt.get(id) as { data: string } | undefined;
  if (!row) return null;
  return JSON.parse(row.data) as BriefResult;
}

export function listBriefs(): BriefSummary[] {
  return (listStmt.all() as { id: string; created_at: string; keyword: string; industry: string; source: string }[])
    .map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      keyword: r.keyword,
      industry: r.industry,
      source: r.source as BriefSource,
    }));
}

export function listBriefsBySource(source: BriefSource): BriefSummary[] {
  return (listBySourceStmt.all(source) as { id: string; created_at: string; keyword: string; industry: string; source: string }[])
    .map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      keyword: r.keyword,
      industry: r.industry,
      source: r.source as BriefSource,
    }));
}
