# NutriAI — Project Build Report

## Overview

**NutriAI** is an AI-powered disease prediction, clinical nutrition, and AI doctor chat web application built from scratch. It combines a rule-based ML engine for disease prediction with a real-time OpenAI-powered chat doctor interface.

---

## What Was Built

| Feature | Description |
|---|---|
| WhatsApp-style AI Doctor Chat | Full conversation interface with history, streaming responses |
| Disease Prediction Engine | 8-disease rule-based ML system with confidence scoring |
| Indian Diet Plans | Personalized morning-to-night meal plans per disease |
| Ayurvedic Home Remedies | Traditional Indian remedies for each condition |
| Severity Assessment | Mild / Moderate / Severe classification |
| Dynamic Follow-up Questions | Symptom-based follow-up questionnaire |
| Conversation Persistence | Full chat history saved to PostgreSQL database |
| Real-time AI Streaming | Token-by-token response streaming (SSE) |

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| Vite | 7 | Build tool & dev server |
| TypeScript | 5.9 | Type safety |
| Tailwind CSS | v4 | Utility-first styling |
| Framer Motion | Latest | Animations & transitions |
| Lucide React | Latest | Icon library |
| Wouter | Latest | Client-side routing |
| Sora + Inter | Google Fonts | Typography |

### Backend — API Server
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 24 | Runtime |
| Express | 5 | HTTP server framework |
| TypeScript | 5.9 | Type safety |
| Drizzle ORM | Latest | Database ORM |
| Zod | v4 | Request validation |
| Pino | Latest | Structured logging |
| esbuild | Latest | TypeScript bundler |

### Backend — ML Service
| Technology | Version | Purpose |
|---|---|---|
| Python | 3.11 | Runtime |
| Flask | Latest | HTTP micro-framework |
| Custom Rule Engine | Built from scratch | Disease prediction logic |

### Database
| Technology | Purpose |
|---|---|
| PostgreSQL | Primary database |
| Drizzle ORM | Schema management & queries |
| Drizzle Kit | Schema push & migrations |

### AI Integration
| Technology | Purpose |
|---|---|
| OpenAI GPT (via Replit AI Integrations) | AI doctor chat responses |
| Server-Sent Events (SSE) | Real-time token streaming |
| Custom System Prompt | Doctor persona + structured medical responses |

### Monorepo & Tooling
| Technology | Purpose |
|---|---|
| pnpm Workspaces | Monorepo package manager |
| Orval | OpenAPI → TypeScript codegen (Zod schemas + React Query hooks) |
| OpenAPI 3.0 (YAML) | API contract / single source of truth |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    User Browser                      │
│              React + Vite (Port: dynamic)            │
│         WhatsApp-style Chat UI + Welcome Screen      │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP / SSE fetch()
                       ▼
┌─────────────────────────────────────────────────────┐
│              Express API Server (Port 8080)          │
│                                                     │
│  POST /api/predict        → ML Service proxy        │
│  POST /api/follow-up      → ML Service proxy        │
│  GET/POST /api/openai/    → OpenAI + PostgreSQL     │
│  conversations/:id/messages (SSE stream)            │
└──────────┬───────────────────────┬──────────────────┘
           │                       │
           ▼                       ▼
┌─────────────────┐    ┌──────────────────────────────┐
│ Python Flask ML │    │  PostgreSQL Database          │
│ Service (5001)  │    │  • conversations table        │
│                 │    │  • messages table             │
│ 8 diseases      │    │  (full history persistence)  │
│ Rule-based      │    └──────────────────────────────┘
│ Indian diet     │                 │
│ Home remedies   │                 ▼
└─────────────────┘    ┌──────────────────────────────┐
                       │  OpenAI GPT                  │
                       │  (Replit AI Integrations)    │
                       │  gpt-4.1-mini model          │
                       │  Streaming enabled           │
                       └──────────────────────────────┘
```

---

## Database Schema

### `conversations`
| Column | Type | Description |
|---|---|---|
| id | serial (PK) | Auto-increment ID |
| title | text | First message (truncated to 60 chars) |
| createdAt | timestamp | Creation time |

### `messages`
| Column | Type | Description |
|---|---|---|
| id | serial (PK) | Auto-increment ID |
| conversationId | integer (FK) | References conversations.id |
| role | text | "user" or "assistant" |
| content | text | Full message content |
| createdAt | timestamp | Creation time |

---

## ML Disease Prediction Engine

**8 Diseases Covered:**

| Disease | Key Symptoms |
|---|---|
| Flu (Influenza) | Fever, body ache, chills, fatigue, headache |
| Common Cold | Runny nose, sore throat, sneezing, mild fever |
| Migraine | Severe headache, dizziness, nausea, light sensitivity |
| Gastroenteritis | Vomiting, diarrhea, nausea, stomach pain |
| Dengue Fever | High fever, rash, joint pain, severe fatigue |
| Typhoid | Sustained fever, loss of appetite, abdominal pain |
| Malaria | Cyclic fever, chills, sweating, fatigue |
| Viral Fever | Fever, fatigue, body ache, mild sore throat |

**Prediction Features:**
- Confidence scoring (High / Medium / Low + percentage)
- Severity classification (Mild / Moderate / Severe)
- Top disease selection from ranked predictions
- Personalized Indian diet plan per disease
- Morning / Lunch / Dinner / Snacks / Hydration breakdown
- Foods to avoid list
- Ayurvedic home remedies (3–5 per disease)
- General precautions

---

## AI Doctor System Prompt

The AI is configured to behave as a clinical doctor and nutritionist with these rules:
- Gathers symptom information before giving advice
- Asks follow-up questions if information is incomplete
- Responds in a structured format: Possible Conditions → Diet Plan → Foods to Avoid → Home Remedies → Lifestyle Advice → Disclaimer
- Specialises in Indian diet plans (morning-to-night meal timing)
- Provides Ayurvedic / traditional Indian home remedies
- Always includes a medical disclaimer
- Advises emergency care when symptoms are critical

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/predict | Disease prediction + diet plan |
| POST | /api/follow-up | Dynamic follow-up questions |
| GET | /api/openai/conversations | List all conversations |
| POST | /api/openai/conversations | Create new conversation |
| GET | /api/openai/conversations/:id | Get conversation + messages |
| DELETE | /api/openai/conversations/:id | Delete conversation |
| GET | /api/openai/conversations/:id/messages | List messages |
| POST | /api/openai/conversations/:id/messages | Send message (SSE stream) |

---

## Frontend Features

- **WhatsApp-style layout** — Dark sidebar (300px) + light chat panel
- **Conversation sidebar** — Lists all past consultations, click to resume
- **Welcome screen** — Logo, tagline, 4 sample prompt chips
- **Message bubbles** — User (gradient purple, right-aligned) + AI (white card, left-aligned)
- **Real-time streaming** — Characters appear token-by-token as the AI generates
- **Typing indicator** — 3 animated dots while AI is thinking
- **Markdown rendering** — Bold, italic, headers, bullet lists, horizontal rules, code
- **Auto-scroll** — Chat scrolls to latest message automatically
- **Collapsible sidebar** — Toggle button hides/shows conversation list
- **New Consultation** — Creates a fresh conversation
- **Delete** — Hover over any conversation to reveal delete button
- **Multiline input** — Textarea grows up to 4 lines, Enter to send, Shift+Enter for newline
- **Fully responsive** — Works on desktop and mobile

---

## Monorepo Package Structure

```
workspace/
├── artifacts/
│   ├── nutri-ai/              ← React + Vite frontend
│   ├── api-server/            ← Express API server
│   └── nutri-ai-ml/           ← Python Flask ML service
├── lib/
│   ├── db/                    ← Drizzle ORM + PostgreSQL schema
│   ├── api-spec/              ← OpenAPI 3.0 YAML spec
│   ├── api-client-react/      ← Generated React Query hooks
│   ├── api-zod/               ← Generated Zod validation schemas
│   └── integrations-openai-ai-server/  ← OpenAI server client
└── pnpm-workspace.yaml
```

---

## Running Services

| Service | Command | Port |
|---|---|---|
| Frontend | `pnpm --filter @workspace/nutri-ai run dev` | Dynamic (env PORT) |
| API Server | `pnpm --filter @workspace/api-server run dev` | 8080 |
| ML Service | `ML_PORT=5001 python artifacts/nutri-ai-ml/app.py` | 5001 |

---

*Report generated for NutriAI — AI Doctor & Smart Health Assistant*
