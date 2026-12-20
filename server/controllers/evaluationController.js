import mongoose from "mongoose";
import { runEvaluation } from "../services/evaluationService.js";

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

export { evaluatePrompt };