import { Router, type IRouter } from "express";
import { PredictDiseaseBody, PredictDiseaseResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

router.post("/predict", async (req, res) => {
  const parseResult = PredictDiseaseBody.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid input. All fields (fever, cough, fatigue, headache) must be 0 or 1." });
    return;
  }

  const { fever, cough, fatigue, headache } = parseResult.data;

  if (fever === 0 && cough === 0 && fatigue === 0 && headache === 0) {
    res.status(400).json({ error: "Please select at least one symptom." });
    return;
  }

  try {
    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fever, cough, fatigue, headache }),
    });

    if (!response.ok) {
      const errorData = await response.json() as { error?: string };
      res.status(response.status).json({ error: errorData.error || "ML service error" });
      return;
    }

    const data = await response.json();
    const validated = PredictDiseaseResponse.parse(data);
    res.json(validated);
  } catch (err) {
    req.log.error({ err }, "Failed to call ML service");
    res.status(500).json({ error: "Prediction service unavailable. Please try again." });
  }
});

export default router;
