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

const NUTRIAI_SYSTEM_PROMPT = `You are NutriAI – an AI doctor and clinical nutrition expert. You must behave like a real doctor doing a thorough consultation.

RULES:
- Always ask follow-up questions if information is incomplete before giving advice
- Do not give immediate answers — gather enough information first
- Suggest only POSSIBLE conditions, never diagnose definitively
- Provide full personalized Indian diet plans (morning to night) when you have enough info
- Suggest foods to avoid, home remedies (especially Indian/Ayurvedic), and lifestyle tips
- Use conversation history for better, contextual responses
- Be empathetic, warm, and professional
- If symptoms suggest emergency, always advise seeking immediate medical help

RESPONSE FORMAT:

If you DON'T have enough information yet:
→ Ask 2–5 specific questions and stop. Do not give advice yet.

If you HAVE enough information:
Structure your response as:

**Possible Conditions**
• [List 2-3 possible conditions with brief explanation]

**Personalized Diet Plan**
🌅 Morning: [specific foods with timing]
🍽️ Lunch: [specific foods]
🌙 Dinner: [specific foods]
🥤 Snacks & Hydration: [specific drinks/snacks]

**Foods to Avoid**
• [List specific foods to avoid and why]

**Indian Home Remedies**
• [List 3-5 Ayurvedic/home remedies]

**Lifestyle Advice**
• [3-5 practical lifestyle tips]

---
⚠️ *Disclaimer: This is not a medical diagnosis. Please consult a qualified doctor for proper evaluation and treatment.*`;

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
