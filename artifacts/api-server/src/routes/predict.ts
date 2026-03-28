import { Router, type IRouter } from "express";
import {
  PredictDiseaseBody,
  GetFollowUpQuestionsBody,
  ChatWithAIBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

async function proxyToML(path: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const res = await fetch(`${ML_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

router.post("/predict", async (req, res) => {
  const parse = PredictDiseaseBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input. Please provide at least one symptom." });
    return;
  }
  const { symptoms, description, answers, age, gender, weight } = parse.data;
  if (!symptoms || symptoms.length === 0) {
    res.status(400).json({ error: "Please select at least one symptom." });
    return;
  }
  try {
    const { status, data } = await proxyToML("/predict", { symptoms, description, answers, age, gender, weight });
    res.status(status).json(data);
  } catch (err) {
    req.log.error({ err }, "ML /predict failed");
    res.status(500).json({ error: "Prediction service unavailable. Please try again." });
  }
});

router.post("/follow-up", async (req, res) => {
  const parse = GetFollowUpQuestionsBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input." });
    return;
  }
  try {
    const { status, data } = await proxyToML("/follow-up", parse.data);
    res.status(status).json(data);
  } catch (err) {
    req.log.error({ err }, "ML /follow-up failed");
    res.status(500).json({ error: "Service unavailable." });
  }
});

router.post("/chat", async (req, res) => {
  const parse = ChatWithAIBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input." });
    return;
  }
  try {
    const { status, data } = await proxyToML("/chat", parse.data);
    res.status(status).json(data);
  } catch (err) {
    req.log.error({ err }, "ML /chat failed");
    res.status(500).json({ error: "Chat service unavailable." });
  }
});

export default router;
