import express from "express";
import {
    createPrompt,
    getPrompts,
    getPromptById,
    updatePrompt,
    deletePrompt,
    createPromptVersion,
    getPromptVersions
} from "../controllers/promptController.js";

const router = express.Router();

router.post("/", createPrompt);
router.get("/", getPrompts);
router.get("/:id", getPromptById);
router.put("/:id", updatePrompt);
router.delete("/:id", deletePrompt);
router.post("/:id/versions", createPromptVersion);
router.get("/:id/versions", getPromptVersions);

export default router;