# NutriAI - Next-Generation Agentic Health Assistant (Project Report)

## 1. Project Overview & Problem Statement
*   **The Problem:** Traditional health bots perform "blind keyword guessing" (e.g., matching "Back pain" falsely to "Dengue" because both have "pain"). Furthermore, typical chatbots lack the ability to "reason"—they throw a generic diet plan instead of asking a patient clarifying questions.
*   **The Solution (NutriAI):** An intelligent medical assistant that uses a **Two-Phase Agentic Workflow** and **Semantic Regex Search** to act like a real doctor. It extracts exact symptoms, cross-references an expert Indian Medical Database, asks intelligent queries when symptoms are vague, and generates personalized Ayurvedic/Medical diet plans in multiple languages.

---

## 2. Technology Stack & Why We Chose It
*   **Frontend:** React.js, Tailwind CSS (for modern UI), Vite (for lightning-fast bundling).
*   **Backend:** Node.js, Express.js (non-blocking architecture handles streaming server-sent events efficiently).
*   **AI Models (via Groq API):**
    *   `llama-3.1-8b-instant`: Used heavily for fast, logical NLP processing (like symptom extraction).
    *   `llama-3.3-70b-versatile`: The flagship Large Language Model used as the core "Doctor Persona" for empathy, diagnosing, and drafting detailed diet plans.
*   **Why Groq over OpenAI?** We utilized Groq's Language Processing Units (LPUs) because they are drastically faster than traditional GPUs and operate at around 800 tokens per second. This gives the app a real-time conversational flair without lag, and circumvents strict rate-limit errors found on standard OpenAI free API tiers.

---

## 3. The Core Architecture (How It Works End-to-End)

When a user types: *"Mera pet dard hai"* (My stomach hurts), here is the entire backend flow:

### Step 1: Pre-processing & Language Control
The message is sent to the Node.js backend alongside their **Patient Vitals** (Age, Gender, Medical History) extracted from the frontend profile section. Language tags like `[LANGUAGE: Hindi]` are embedded unseen to force the AI to respect regional boundaries natively.

### Step 2: The NLP Extractor Pipeline
Before any diagnosis happens, the backend silently calls `llama-3.1-8b-instant`.
*   **Why?** Users speak in slang/Hinglish (e.g., "Ghutan me dard").
*   **Action:** The 8B model acts purely as a translator and isolates standard medical terms.
*   **Output:** `"stomach pain"`.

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
Finally, `llama-3.3-70b-versatile` receives the precise context: *[User Vitals + Mapped Diseases + Extracted Context]*. It streams the response back to the UI containing:
1. Likely Conditions
2. Diet Recommendations (Lunch/Dinner/Avoid)
3. Customized Home Remedies 

---

## 4. Key Differentiators to Pitch to Teachers
1.  **Not Just API Wrappers:** We didn't just plug in ChatGPT. We built a **Routing State Machine** containing an Extractor Model and a Generator Model.
2.  **No Hallucinations:** Most ChatGPT projects hallucinate medical answers. By strictly embedding a verified database (`disease-db.js`) and forcing the LLM to prioritize it, we built a highly safe **RAG (Retrieval-Augmented Generation) engine**.
3.  **Cross-Language Standardization:** The system accepts Hinglish input but standardizes everything structurally on the backend, making the DB search language-agnostic. 
4.  **Context-Aware Patient Profiles:** Diet recommendations morph dynamically based on the User Profile (e.g., if a user is Diabetic, the diet logic adjusts implicitly).
