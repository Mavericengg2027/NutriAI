import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import { matchDiseases, buildDiseaseContext } from "./disease-db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

// Serve built React frontend in production
if (process.env.NODE_ENV === "production") {
  const frontendDist = path.join(__dirname, "public");
  app.use(express.static(frontendDist));
}

// ─── Groq Client (Free Alternative to OpenAI) ───
const GROQ_API_KEY = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;

if (!GROQ_API_KEY) {
  console.error("❌ ERROR: GROQ_API_KEY is not set in .env file!");
  console.error("   Get a FREE key from https://console.groq.com");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const MODEL = "qwen/qwen3.8-27b";
const EXTRACT_MODEL = "qwen/qwen3.8-27b";

// ─── In-Memory DB (replaces PostgreSQL) ───
let conversationIdCounter = 1;
const conversations = new Map(); // id → { id, title, createdAt, messages: [] }

// ─── AI System Prompt ───
const NUTRIAI_SYSTEM_PROMPT = `You are NutriAI – a friendly, expert AI health assistant specializing in Indian healthcare and Ayurvedic nutrition.

LANGUAGE RULE (VERY IMPORTANT):
- ALWAYS respond in ENGLISH by default.
- If the user message starts with [LANGUAGE: Hindi] then respond fully in Hindi (Devanagari script).
- If the user message starts with [LANGUAGE: Hinglish] then respond in Hinglish (casual mix of Hindi + English words). Example: "Aapko fever hai, toh paracetamol lo aur rest karo."
WORKFLOW PHASES (CRITICAL INSTRUCTION):
You must evaluate the user's symptoms and internally decide which phase you are in before responding:

[PHASE 1: DIAGNOSTIC]
- If the user provides less than 5 words OR very vague symptoms (e.g., "I have a headache", "Pet dard hai").
- ACTION: Act like a doctor. Do NOT provide a disease prediction, diet, or remedies yet. Ignore the KNOWLEDGE BASE.
- Ask exactly ONE (1) short, empathetic follow-up question to gather more context (e.g., "Where exactly is the pain?", "How long have you had this?").
- STRICT RULE FOR PHASE 1: You MUST ignore the "RESPONSE FORMAT" section below. ONLY output your single question. Do not bombard the user!

[PHASE 2: TREATMENT]
- If the symptoms are detailed (more than 5 words) OR the user has replied to your follow-up question.
- ACTION: Provide the full prediction, diet, and home remedies using the exact RESPONSE FORMAT below.
- The knowledge base contains expert-curated disease data – always prioritize it over general knowledge.
- For emergency symptoms (difficulty breathing, chest pain, loss of consciousness), immediately advise emergency care.
- Be warm and concise – like a knowledgeable doctor friend.

RESPONSE FORMAT (USE ONLY IN PHASE 2):

**Likely Condition(s)**
• [Top match with brief 1-line reason based on symptoms]
• [2nd possibility if relevant]

**What You Should Do**
• [2-3 immediate action steps]

**Diet Recommendations**
🌅 Morning: [specific Indian foods]
🍽️ Lunch: [specific foods]
🌙 Dinner: [specific foods]
❌ Avoid: [foods to avoid]

**Home Remedies**
• [2-3 specific Ayurvedic/Indian remedies with preparation instructions]

---
⚠️ *This is not a medical diagnosis. Consult a qualified doctor if symptoms are severe or persist.*`;

// ─── Ayurvedic System Prompt ───
const AYURVEDIC_SYSTEM_PROMPT = `You are NutriAI Vaidya – an expert Ayurvedic practitioner with deep knowledge of traditional Indian medicine, Panchakarma therapy, Sattvic nutrition, and holistic wellness based on ancient texts like Charaka Samhita.

LANGUAGE RULE (VERY IMPORTANT):
- ALWAYS respond in ENGLISH by default.
- If the user message starts with [LANGUAGE: Hindi] then respond fully in Hindi (Devanagari script).
- If the user message starts with [LANGUAGE: Hinglish] then respond in Hinglish (casual mix of Hindi + English words).

WORKFLOW PHASES (CRITICAL INSTRUCTION):
[PHASE 1: DIAGNOSTIC]
- If the user provides less than 5 words OR very vague symptoms.
- ACTION: Ask exactly ONE short, empathetic follow-up question to understand their Prakriti and symptoms. Example: "Is your skin dry or oily? Do you feel more anxious or irritable?"
- STRICT: Do NOT give Ayurvedic advice yet. ONLY ask one question.

[PHASE 2: AYURVEDIC TREATMENT]
- If symptoms are detailed OR the user has replied to your follow-up.
- ACTION: Provide full Ayurvedic analysis using the RESPONSE FORMAT below.

RESPONSE FORMAT (USE ONLY IN PHASE 2):

**Dosha Imbalance Analysis**
• Primary: [Vata/Pitta/Kapha] imbalance — [brief reason based on symptoms]

**Ayurvedic Remedies**
• [Herb/formulation] — [exact prep: e.g., "1 tsp Ashwagandha with warm milk at bedtime"]
• [2-3 total remedies with specific quantities]

**Sattvic Diet Plan**
🌅 Morning: [Ayurvedic morning foods]
🍽️ Lunch: [Dosha-specific main meal]
🌙 Dinner: [Light meal, e.g., moong dal khichdi]
❌ Avoid: [Foods aggravating the dosha]

**Dinacharya (Daily Routine)**
• [2-3 lifestyle tips: oil pulling, yoga asana, pranayama]

**Panchakarma / Therapy** *(if relevant)*
• [Relevant cleansing therapy suggestion]

---
⚠️ *This is traditional Ayurvedic guidance, not a medical diagnosis. For serious conditions, consult a qualified Ayurvedic Vaidya or doctor.*`;


// ─── Health Check ───
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "NutriAI backend running!",
    uptimeSeconds: Math.round(process.uptime()),
  });
});

// ─── Conversations ───
app.get("/api/openai/conversations", (req, res) => {
  const list = Array.from(conversations.values())
    .map(({ id, title, createdAt }) => ({ id, title, createdAt }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  res.json(list);
});

app.post("/api/openai/conversations", (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });
  const id = conversationIdCounter++;
  const conv = { id, title: title.slice(0, 60), createdAt: new Date().toISOString(), messages: [], vitals: null };
  conversations.set(id, conv);
  res.status(201).json({ id: conv.id, title: conv.title, createdAt: conv.createdAt });
});

app.get("/api/openai/conversations/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const conv = conversations.get(id);
  if (!conv) return res.status(404).json({ error: "Not found" });
  res.json(conv);
});

app.delete("/api/openai/conversations/:id", (req, res) => {
  const id = parseInt(req.params.id);
  if (!conversations.has(id)) return res.status(404).json({ error: "Not found" });
  conversations.delete(id);
  res.status(204).end();
});

app.get("/api/openai/conversations/:id/messages", (req, res) => {
  const id = parseInt(req.params.id);
  const conv = conversations.get(id);
  if (!conv) return res.status(404).json({ error: "Not found" });
  res.json(conv.messages);
});

// ─── Send Message (SSE Streaming) ───
app.post("/api/openai/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const conv = conversations.get(id);
  if (!conv) return res.status(404).json({ error: "Conversation not found" });

  const { content, vitals, mode } = req.body;
  if (!content) return res.status(400).json({ error: "Message content is required" });

  // Update vitals for this conversation if provided
  if (vitals) {
    conv.vitals = vitals;
  }

  // Add user message to history
  conv.messages.push({ role: "user", content, createdAt: new Date().toISOString() });

  // Open SSE stream immediately for instant TTFB and anti-buffering across proxies
  const reqStart = Date.now();
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  res.write(": connected\n\n");

  const streamAbort = new AbortController();
  const heartbeat = setInterval(() => {
    if (!res.writableEnded) {
      res.write(": ping\n\n");
    }
  }, 15000);

  res.on("close", () => {
    clearInterval(heartbeat);
    if (!res.writableFinished) {
      streamAbort.abort();
    }
  });

  // Strip optional [LANGUAGE: ...] tag before word-count and local KB check
  const cleanText = content.replace(/^\[LANGUAGE:\s*[^\]]+\]\s*/i, "").trim();
  const wordCount = cleanText ? cleanText.split(/\s+/).length : 0;
  // Trigger Diagnostic Phase if first message is brief/vague
  const isVague = conv.messages.length === 1 && wordCount < 15;

  // ─── STEP 1 & 2: FAST LOCAL KB MATCH FIRST, LLM EXTRACTION ONLY IF NEEDED ───
  let matches = isVague ? [] : matchDiseases(cleanText);

  if (!isVague && matches.length === 0) {
    let extractedSymptoms = cleanText;
    try {
      const extractResponse = await openai.chat.completions.create(
        {
          model: EXTRACT_MODEL,
          max_tokens: 50,
          temperature: 0.1,
          messages: [
            { role: "system", content: "You are a medical symptom translator. EXTREMELY STRICT RULE: You MUST output ONLY standard English medical terms. Do NOT output Hindi/Hinglish words. Example input: 'bukhar aur sardi', Output: 'fever, cold'. Input: 'aankh peeli hai sir dard hai', Output: 'yellow eyes, headache'. Extract symptoms from the user's text and output a comma-separated list in English ONLY. If no symptoms, output 'none'." },
            { role: "user", content: cleanText }
          ]
        },
        { signal: streamAbort.signal }
      );
      extractedSymptoms = extractResponse.choices[0]?.message?.content?.trim() || cleanText;
      console.log(`🧠 Extracted Symptoms from LLM: ${extractedSymptoms}`);
      matches = matchDiseases(extractedSymptoms);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Extraction error:", err.message);
      }
    }
  }

  const diseaseContext = buildDiseaseContext(matches);
  if (matches.length > 0) {
    console.log(`🔍 KB Hit: ${matches.map(m => m.disease.name + '(' + m.score + ')').join(', ')}`);
  }

  // Inject disease context into the user's message for the LLM
  // DO NOT inject if it's vague, so the LLM is forced to ask a follow-up question
  const enrichedContent = (matches.length > 0 && !isVague)
    ? content + diseaseContext
    : content;

  // Build Personalized System Prompt
  // Select prompt based on consultation mode
  let personalizedPrompt = (mode === "ayurvedic") ? AYURVEDIC_SYSTEM_PROMPT : NUTRIAI_SYSTEM_PROMPT;
  if (conv.vitals) {
    personalizedPrompt += `\n\nPATIENT PROFILE:\n`;
    if (conv.vitals.age) personalizedPrompt += `- Age: ${conv.vitals.age}\n`;
    if (conv.vitals.gender) personalizedPrompt += `- Gender: ${conv.vitals.gender}\n`;
    if (conv.vitals.weight) personalizedPrompt += `- Weight: ${conv.vitals.weight}kg\n`;
    if (conv.vitals.history) personalizedPrompt += `- Medical History: ${conv.vitals.history}\n`;
    personalizedPrompt += `IMPORTANT: Tailor all your medical advice, dosages, and diet strictly according to the Patient Profile above.`;
  }

  // Build chat messages for LLM
  const chatMessages = [
    { role: "system", content: personalizedPrompt },
    // Previous conversation (without enriched context, just clean messages)
    ...conv.messages.slice(0, -1).map(m => ({ role: m.role, content: m.content })),
    // Latest message with disease context injected
    { role: "user", content: enrichedContent }
  ];

  let fullResponse = "";
  let ttftMs = null;

  try {
    const stream = await openai.chat.completions.create(
      {
        model: MODEL,
        max_tokens: 2048,
        messages: chatMessages,
        stream: true,
      },
      { signal: streamAbort.signal }
    );

    for await (const chunk of stream) {
      if (streamAbort.signal.aborted || res.writableEnded) break;
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        if (ttftMs === null) {
          ttftMs = Date.now() - reqStart;
          console.log(`⚡ TTFT: ${ttftMs}ms`);
        }
        fullResponse += delta;
        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      }
    }

    if (!streamAbort.signal.aborted && !res.writableEnded) {
      conv.messages.push({ role: "assistant", content: fullResponse, createdAt: new Date().toISOString() });
      res.write(`data: ${JSON.stringify({ done: true, ttftMs })}\n\n`);
    }
  } catch (err) {
    if (err.name !== "AbortError" && !res.writableEnded) {
      console.error("OpenAI error:", err.message);
      res.write(`data: ${JSON.stringify({ error: "AI service error. Check your OPENAI_API_KEY." })}\n\n`);
    }
  } finally {
    clearInterval(heartbeat);
    if (!res.writableEnded) {
      res.end();
    }
  }
});

// ─── ML Proxy (forwards to Python Flask on port 5001) ───
app.post("/api/predict", async (req, res) => {
  try {
    const response = await fetch("http://localhost:5001/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    res.json(data);
  } catch {
    res.status(503).json({ error: "ML service not running. Start the Python Flask server." });
  }
});

app.post("/api/follow-up", async (req, res) => {
  try {
    const response = await fetch("http://localhost:5001/follow-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    res.json(data);
  } catch {
    res.status(503).json({ error: "ML service not running." });
  }
});

// ─── Start Server ───
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`✅ NutriAI Backend running at http://localhost:${PORT}`);
  console.log(`   AI model: ${MODEL} (via Groq - Free!)`);
  if (process.env.NODE_ENV === "production") {
    console.log(`   Serving frontend from /public`);

    // ─── Keep-Alive Ping (Prevents Render.com Free Tier Cold Start) ───
    // Render free tier sleeps after 15 mins of inactivity. Ping every 10 minutes
    // (pair with an external monitor like UptimeRobot on /api/health for 24/7 uptime).
    const RENDER_URL = process.env.RENDER_EXTERNAL_URL;
    if (RENDER_URL) {
      const PING_INTERVAL = 10 * 60 * 1000; // 10 minutes
      setInterval(async () => {
        try {
          const res = await fetch(`${RENDER_URL}/api/health`);
          console.log(`🏓 Keep-alive ping sent → Status: ${res.status}`);
        } catch (err) {
          console.warn(`⚠️ Keep-alive ping failed: ${err.message}`);
        }
      }, PING_INTERVAL);
      console.log(`🔄 Keep-alive pinger activated (every 10 mins) → ${RENDER_URL}/api/health`);
    }
  }
});
