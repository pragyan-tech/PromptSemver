import mongoose from "mongoose";
import { runEvaluation } from "../services/evaluationService.js";
import Evaluation from "../models/Evaluation.js";

const evaluatePrompt = async (req, res) => {
    try {
        const { promptId } = req.params;
        const { version } = req.body || {};

        if (!mongoose.isValidObjectId(promptId)) {
            return res.status(400).json({
                message: "Invalid prompt ID"
            });
        }

        if (typeof version !== "string" || !version.trim()) {
            return res.status(400).json({
                message: "Prompt version is required"
            });
        }

        const evaluation = await runEvaluation(
            promptId,
            version.trim()
        );

        return res.status(201).json({
            message: "Prompt evaluation completed successfully",
            evaluation
        });

    } catch (error) {
        if (error.message === "Invalid semantic version") {
            return res.status(400).json({
                message: "Invalid semantic version format. Use major.minor.patch."
            });
        }
        if (error.message === "PROMPT_NOT_FOUND") {
            return res.status(404).json({
                message: "Prompt not found"
            });
        }

        if (error.message === "VERSION_NOT_FOUND") {
            return res.status(404).json({
                message: "Prompt version not found"
            });
        }

        if (error.message === "NO_ACTIVE_TEST_CASES") {
            return res.status(400).json({
                message: "No active test cases found for this prompt"
            });
        }

        console.error("Evaluation error:", error);

        return res.status(500).json({
            message: "Failed to evaluate prompt"
        });
    }
};

const getEvaluationHistory = async (req, res) => {
    try {
        const { promptId } = req.params;

        if (!mongoose.isValidObjectId(promptId)) {
            return res.status(400).json({
                message: "Invalid prompt ID"
            });
        }

        const evaluations = await Evaluation.find({
            prompt: promptId
        })
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json({
            evaluations
        });

    } catch (error) {
        console.error("Evaluation history error:", error);

        return res.status(500).json({
            message: "Failed to fetch evaluation history"
        });
    }
};

export { evaluatePrompt , getEvaluationHistory };