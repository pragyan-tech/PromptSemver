import express from "express";
import { evaluatePrompt } from "../controllers/evaluationController.js";

const router = express.Router();

router.post("/:promptId", evaluatePrompt);

export default router;