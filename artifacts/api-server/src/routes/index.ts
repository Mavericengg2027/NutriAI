import { Router, type IRouter } from "express";
import healthRouter from "./health";
import predictRouter from "./predict";
import openaiRouter from "./openai/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use(predictRouter);
router.use("/openai", openaiRouter);

export default router;
