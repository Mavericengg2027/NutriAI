# Local Setup Plan

## Strategy: Create a standalone `local-app/` folder inside the project

### What we'll create:
- `local-app/` — self-contained project, NO Replit deps, NO PostgreSQL
  - `frontend/` — React + Vite (copy from artifacts/nutri-ai, strip Replit plugins)
  - `backend/` — Express server (replace Replit OpenAI + Drizzle DB with simple OpenAI + in-memory/JSON store)  
  - `ml/` — Python Flask (already clean, just copy across)

### Key Changes:
1. Vite config — remove @replit plugins, remove PORT/BASE_PATH env requirement
2. API server — replace @workspace/integrations-openai-ai-server with direct `openai` package
3. API server — replace PostgreSQL + Drizzle with in-memory conversations store (JSON in RAM)
4. Frontend — remove @workspace/api-client-react dependency (not needed, uses fetch directly)
5. Add .env.example and README with setup instructions
