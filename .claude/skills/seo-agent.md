# Skill: seo-agent

Trigger: when asked to generate, regenerate, or review a SEO content brief.

## Usage
1. Confirm the target keyword and industry from the user.
2. POST to /api/brief:
   ```
   curl -X POST http://localhost:3001/api/brief \
     -H "Content-Type: application/json" \
     -H "X-API-Key: $API_KEY" \
     -d '{"keyword": "...", "industry": "..."}'
   ```
3. The response contains `id` and `markdownBrief`. Display the Markdown inline.
4. To retrieve later: GET /api/brief/:id with the same X-API-Key header.

## Agent Pipeline
- ResearchAgent (~4s): search intent, 10 LSI keywords, difficulty 1-100
- StrategistAgent (~5s): 3 title variants, 5-section H2/H3 outline, 3 internal link anchors
- DeliveryAgent (~6s): full Markdown brief, word count target, read time estimate

Total latency: ~15s for 3 sequential Claude calls.
