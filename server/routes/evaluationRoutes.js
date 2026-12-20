import express from "express";
import {
    evaluatePrompt,
    getEvaluationHistory
} from "../controllers/evaluationController.js";

const router = express.Router();

router.post("/:promptId", evaluatePrompt);
router.get("/:promptId", getEvaluationHistory);

export default router;