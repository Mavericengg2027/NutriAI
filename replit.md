# NutriAI - AI Doctor & Smart Health Assistant

## Overview

AI-powered WhatsApp-style chat app featuring an AI doctor, disease prediction, clinical nutrition plans, and personalized Indian diet/home remedy recommendations. Powered by OpenAI GPT with real-time streaming responses.

## Architecture

- **Frontend**: React + Vite (artifacts/nutri-ai) — served at `/`
- **API Server**: Express (artifacts/api-server) — served at `/api`
- **ML Service**: Python Flask (artifacts/nutri-ai-ml) — runs on port 5001 internally

## Key Features

- WhatsApp-style AI doctor chat with conversation history
- Real-time SSE streaming responses from OpenAI GPT
- Conversation persistence in PostgreSQL (conversations + messages tables)
- 8-disease ML prediction engine (rule-based, Python Flask)
- Personalized Indian diet plans and Ayurvedic home remedies
- Multi-step symptom analysis form (18 symptoms)

## AI Chat (OpenAI via Replit AI Integrations)

- Uses `@workspace/integrations-openai-ai-server` package
- Environment: `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY` (auto-set by Replit)
- Model: `gpt-4.1-mini`
- System prompt: behaves as clinical doctor + nutritionist
- SSE streaming: `text/event-stream` response with `data: {"content":"..."}` chunks
- Conversation history stored in DB and sent with each request

## Database Schema (PostgreSQL + Drizzle ORM)

- `conversations`: id, title, createdAt
- `messages`: id, conversationId, role (user/assistant), content, createdAt

## API Routes

### Express (port 8080)
- `GET /api/health` — health check
- `POST /api/predict` — disease prediction via ML service
- `POST /api/follow-up` — dynamic follow-up questions
- `GET /api/openai/conversations` — list all conversations
- `POST /api/openai/conversations` — create conversation
- `GET /api/openai/conversations/:id` — get conversation with messages
- `DELETE /api/openai/conversations/:id` — delete conversation
- `GET /api/openai/conversations/:id/messages` — list messages
- `POST /api/openai/conversations/:id/messages` — send message (SSE streaming)

### Python ML Service (port 5001)
- `POST /predict` — rule-based disease prediction (8 diseases)
- `POST /follow-up` — dynamic follow-up questions

## Frontend Files

- `src/pages/Home.tsx` — main WhatsApp-style chat layout (sidebar + chat panel)
- `src/lib/markdown.ts` — simple regex-based markdown renderer
- `src/lib/utils.ts` — cn() utility
- `src/index.css` — all styles (app-shell, sidebar, bubbles, etc.)
- `src/App.tsx` — React Router with QueryClient

## Workflows

- `NutriAI ML Service`: `ML_PORT=5001 python artifacts/nutri-ai-ml/app.py`
- `artifacts/api-server: API Server`: Express API (port 8080)
- `artifacts/nutri-ai: web`: React Vite frontend

---

# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec at lib/api-spec/openapi.yaml)
- **AI**: Replit AI Integrations (OpenAI-compatible, no user key needed)
- **Frontend**: React + Vite + Tailwind CSS v4 + Framer Motion

## Library Packages

- `lib/db` — Drizzle ORM setup, schema (conversations + messages)
- `lib/api-spec` — OpenAPI spec + codegen config
- `lib/api-client-react` — Generated React Query hooks
- `lib/api-zod` — Generated Zod validation schemas
- `lib/integrations-openai-ai-server` — OpenAI server-side client
- `lib/integrations-openai-ai-react` — OpenAI React hooks (unused)

## Running Locally

```bash
pnpm install
pnpm --filter @workspace/db run push  # run DB migrations
# Then start all 3 workflows
```
