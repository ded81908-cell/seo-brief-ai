# SEO Brief AI — Claude Code Memory

## Project Layout
- `backend/` — Node.js + Express + TypeScript API (port 3001)
- `frontend/` — Next.js 14 App Router (port 3000)

## Run Commands
- Backend dev: `cd backend && npm run dev`
- Frontend dev: `cd frontend && npm run dev`
- Backend build: `cd backend && npm run build`

## Environment Variables

### backend/.env
```
ANTHROPIC_API_KEY=sk-ant-...
API_KEY=your-secret-key
PORT=3001
FRONTEND_URL=http://localhost:3000
```

### frontend/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_KEY=your-secret-key
```

## Agent Chain
1. ResearchAgent  — keyword + industry → search intent, LSI keywords, difficulty
2. StrategistAgent — research data → titles, outline, internal link suggestions
3. DeliveryAgent  — strategy → formatted Markdown brief + word count

All agents use Claude tool_use for guaranteed structured JSON output.

## Key Files
- `backend/src/orchestrator.ts` — chains all three agents with timeout
- `backend/src/agents/` — individual Claude calls
- `backend/src/routes/brief.ts` — POST /api/brief, GET /api/brief/:id
- `backend/src/db.ts` — SQLite schema + queries
- `frontend/src/types.ts` — shared types (duplicated from backend, kept in sync)
