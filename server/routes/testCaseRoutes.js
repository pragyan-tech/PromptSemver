import express from "express";
import {
    createTestCase,
    getTestCases,
    updateTestCase,
    deleteTestCase
} from "../controllers/testCaseController.js";

const router = express.Router();

router.post("/:promptId", createTestCase);
router.get("/:promptId", getTestCases);
router.put("/:promptId/:testCaseId", updateTestCase);
router.delete("/:promptId/:testCaseId", deleteTestCase);

export default router;