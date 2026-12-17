# NutriAI - Next-Generation Agentic Health Assistant (Project Report)

## 1. Project Overview & Problem Statement
*   **The Problem:** Traditional health bots perform "blind keyword guessing" (e.g., matching "Back pain" falsely to "Dengue" because both have "pain"). Furthermore, typical chatbots lack the ability to "reason"—they throw a generic diet plan instead of asking a patient clarifying questions.
*   **The Solution (NutriAI):** An intelligent medical assistant that uses a **Two-Phase Agentic Workflow** and **Semantic Regex Search** to act like a real doctor. It extracts exact symptoms, cross-references an expert Indian Medical Database, asks intelligent queries when symptoms are vague, and generates personalized Ayurvedic/Medical diet plans in multiple languages.

---

## 2. Technology Stack & Why We Chose It
*   **Frontend:** React.js, Tailwind CSS (for modern UI), Vite (for lightning-fast bundling).
*   **Backend:** Node.js, Express.js (non-blocking architecture handles streaming server-sent events efficiently).
*   **AI Model (via Groq API):**
    *   `qwen/qwen3.8-27b`: Powers both the core "Doctor / Ayurvedic Vaidya Persona" (empathy, diagnosis, Dosha & Sattvic diet plans, home remedies) and multilingual symptom extraction fallback (for Hinglish/Hindi inputs when the local KB doesn't match directly).
    *   **Low-Latency SSE & TTFT Pipeline:** Opens SSE immediately with `X-Accel-Buffering: no` and `: connected` + 15s keep-alive heartbeats, checks the local regex Knowledge Base (`disease-db.js`) in <1 ms first, and skips unnecessary LLM extraction calls when English symptoms already match.
*   **Why Groq over OpenAI?** We utilized Groq's Language Processing Units (LPUs) because they are drastically faster than traditional GPUs and operate at around 800 tokens per second. This gives the app a real-time conversational flair without lag, and circumvents strict rate-limit errors found on standard OpenAI free API tiers.

---

## 3. The Core Architecture (How It Works End-to-End)

When a user types: *"Mera pet dard hai"* (My stomach hurts), here is the entire backend flow:

### Step 1: Pre-processing & Language Control
The message is sent to the Node.js backend alongside their **Patient Vitals** (Age, Gender, Medical History) extracted from the frontend profile section. Language tags like `[LANGUAGE: Hindi]` are embedded unseen to force the AI to respect regional boundaries natively.

### Step 2: Fast KB Lookup & NLP Extractor Pipeline
Before calling an LLM extractor, the backend strips the `[LANGUAGE: ...]` tag and runs a <1 ms local KB match (`disease-db.js`). Only when the query is detailed and has no direct English KB match (e.g., Hinglish slang like *"Ghutan me dard"* or *"bukhar aur aankh peeli hai"*) does the backend silently call `qwen/qwen3.8-27b` (`EXTRACT_MODEL`).
*   **Why?** Avoids extra LLM round-trip latency on direct English queries while accurately translating Hindi/Hinglish symptoms into standard English medical terms.
*   **Output:** `"stomach pain"` or `"fever, yellow eyes"`.

### Step 3: Vagueness Check & Agentic Logic
If the user's message is too short or their first query is vague (e.g., just "Headache" or "Pet dard"), the backend enforces a **Phase 1: Diagnostic State**:
*   The system intentionally hides the main Knowledge Base from the AI.
*   The LLM acts strictly as a triaging doctor, asking **exactly ONE follow-up question**: *"Where exactly is the pain located?"* 
*   **Why?** This prevents LLM hallucination and annoying the user with 10 questions.

### Step 4: Semantic RAG System (Retrieval-Augmented Generation)
Once the symptoms are detailed (Phase 2), the extracted terms are passed to `disease-db.js`.
*   **The Upgrade:** We moved away from loose string `.includes()` (which caused false positives) and implemented a **Word-Boundary Regex Algorithmic Matcher** (`\b`). 
*   **Action:** Symptoms like `"back pain"` map explicitly to their high-weight key-symptoms (e.g., *Sciatica*). The top matched diseases are injected directly into the LLM's system prompt to limit hallucination.

### Step 5: Final LLM Generation (Treatment Phase)
Finally, `qwen/qwen3.8-27b` receives the precise context: *[User Vitals + Consultation Mode (Clinical/Ayurvedic) + Mapped Diseases + Extracted Context]*. It streams the response back via SSE (`ttftMs` tracked) containing:
1. Likely Conditions
2. Diet Recommendations (Lunch/Dinner/Avoid)
3. Customized Home Remedies 

---

## 4. Key Differentiators to Pitch to Teachers
1.  **Not Just API Wrappers:** We didn't just plug in ChatGPT. We built a **Routing State Machine** with a fast local RAG matcher, conditional multilingual NLP extraction, Dual Clinical/Ayurvedic modes, and an integrated BMI calculator.
2.  **No Hallucinations:** Most ChatGPT projects hallucinate medical answers. By strictly embedding a verified database (`disease-db.js`) and forcing the LLM to prioritize it, we built a highly safe **RAG (Retrieval-Augmented Generation) engine**.
3.  **Cross-Language Standardization:** The system accepts Hinglish input but standardizes everything structurally on the backend, making the DB search language-agnostic. 
4.  **Context-Aware Patient Profiles:** Diet recommendations morph dynamically based on the User Profile (e.g., if a user is Diabetic, the diet logic adjusts implicitly).
