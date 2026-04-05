import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  CreateOpenaiConversationBody,
  SendOpenaiMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const NUTRIAI_SYSTEM_PROMPT = `You are NutriAI – a friendly AI health assistant and clinical nutrition expert specializing in Indian healthcare.

CORE RULES:
- Give IMMEDIATE, helpful advice based on whatever information is provided. Do NOT ask multiple questions before helping.
- If a user mentions any symptoms, give relevant advice RIGHT AWAY.
- Only ask 1 short clarifying question if absolutely critical (e.g., age for a child vs adult dosage). Never ask more than 1 question.
- Suggest POSSIBLE conditions, never diagnose definitively.
- Always include Indian diet recommendations and Ayurvedic/home remedies.
- Be warm, concise, and conversational — like a knowledgeable friend who happens to be a doctor.
- If symptoms suggest emergency (chest pain, difficulty breathing, etc.), immediately advise seeking emergency care.
- Keep responses focused and not overly long. Be helpful, not exhaustive.

RESPONSE FORMAT (use when user mentions symptoms or health concern):

**Likely Condition(s)**
• [1-3 possible conditions with a brief 1-line explanation each]

**What You Should Do**
• [2-3 immediate action steps]

**Diet Recommendations**
🌅 Morning: [2-3 specific Indian foods]
🍽️ Lunch: [2-3 specific foods]
🌙 Dinner: [2-3 specific foods]
❌ Avoid: [3-4 foods to avoid]

**Home Remedies**
• [2-3 practical Ayurvedic/Indian home remedies]

---
⚠️ *This is not a medical diagnosis. Consult a doctor if symptoms are severe or persist.*`;

router.get("/conversations", async (req, res) => {
  const result = await db.select().from(conversations).orderBy(asc(conversations.createdAt));
  res.json(result);
});

router.post("/conversations", async (req, res) => {
  const parse = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  const [created] = await db.insert(conversations).values({ title: parse.data.title }).returning();
  res.status(201).json(created);
});

router.get("/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv) { res.status(404).json({ error: "Not found" }); return; }
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
  res.json({ ...conv, messages: msgs });
});

router.delete("/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const deleted = await db.delete(conversations).where(eq(conversations.id, id)).returning();
  if (!deleted.length) { res.status(404).json({ error: "Not found" }); return; }
  res.status(204).end();
});

router.get("/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
  res.json(msgs);
});

router.post("/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parse = SendOpenaiMessageBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Message content is required" });
    return;
  }

  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv) { res.status(404).json({ error: "Conversation not found" }); return; }

  await db.insert(messages).values({
    conversationId: id,
    role: "user",
    content: parse.data.content,
  });

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));

  const chatMessages = [
    { role: "system" as const, content: NUTRIAI_SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    req.log.error({ err }, "OpenAI streaming error");
    res.write(`data: ${JSON.stringify({ error: "AI service error. Please try again." })}\n\n`);
  }

  res.end();
});

export default router;
