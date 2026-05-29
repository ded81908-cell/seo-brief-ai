# SEO Brief AI

AI-powered SEO content brief generator using three sequential Claude agents.

**Monthly infra cost: ~¥3,500** (Railway backend + Vercel frontend)  
**Target pricing: ¥9,800/seat/month**

## Architecture

```
Browser → POST /api/brief
        → ResearchAgent  (~5s) — keyword intent, LSI keywords, difficulty
        → StrategistAgent (~5s) — 3 title variants, H2/H3 outline, internal links
        → DeliveryAgent  (~6s) — full Markdown brief, word count, read time
        → SQLite (persist)
        ← BriefResult { id, markdownBrief, ... }
```

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add ANTHROPIC_API_KEY and API_KEY
npm run dev            # http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local   # add NEXT_PUBLIC_API_KEY
npm run dev                         # http://localhost:3000
```

## API Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /health | — | Health check |
| POST | /api/brief | X-API-Key | Generate brief (~15s) |
| GET | /api/brief/:id | X-API-Key | Retrieve brief by ID |
| GET | /api/brief | X-API-Key | List recent briefs (50) |

## Deployment

- **Backend**: Railway — set env vars, `npm run build && npm start`
- **Frontend**: Vercel — connect repo, set `NEXT_PUBLIC_API_URL` to Railway URL

## findskill MCP

`.claude/settings.json` configures the findskill MCP server for skill discovery within Claude Code sessions. Run `npx findskills "seo brief"` to find community skills relevant to this project.
