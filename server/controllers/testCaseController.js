import mongoose from "mongoose";
import Prompt from "../models/Prompt.js";
import PromptTestCase from "../models/PromptTestCase.js";

const createTestCase = async (req, res) => {
    try {
        const { name, input, expectedBehavior } = req.body;
        const { promptId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(promptId)) {
            return res.status(400).json({
                message: "Invalid prompt ID"
            });
        }

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof input !== "string" ||
            !input.trim() ||
            typeof expectedBehavior !== "string" ||
            !expectedBehavior.trim()
        ) {
            return res.status(400).json({
                message: "Name, input and expected behavior are required"
            });
        }

        const prompt = await Prompt.findById(promptId);

        if (!prompt) {
            return res.status(404).json({
                message: "Prompt not found"
            });
        }

        const testCase = await PromptTestCase.create({
            prompt: promptId,
            name: name.trim(),
            input: input.trim(),
            expectedBehavior: expectedBehavior.trim()
        });

        return res.status(201).json({
            message: "Test case created successfully",
            data: testCase
        });

    } catch (error) {
        console.error("Create test case error:", error.message);

        return res.status(500).json({
            message: "Failed to create test case"
        });
    }
};

const getTestCases = async (req, res) => {
    try {
        const { promptId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(promptId)) {
            return res.status(400).json({
                message: "Invalid prompt ID"
            });
        }

        const prompt = await Prompt.findById(promptId);

        if (!prompt) {
            return res.status(404).json({
                message: "Prompt not found"
            });
        }

        const testCases = await PromptTestCase.find({
            prompt: promptId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            count: testCases.length,
            data: testCases
        });

    } catch (error) {
        console.error("Get test cases error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve test cases"
        });
    }
};

const updateTestCase = async (req, res) => {
    try {
        const { promptId, testCaseId } = req.params;
        const { name, input, expectedBehavior, isActive } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(promptId) ||
            !mongoose.Types.ObjectId.isValid(testCaseId)
        ) {
            return res.status(400).json({
                message: "Invalid prompt ID or test case ID"
            });
        }

        const prompt = await Prompt.findById(promptId);

        if (!prompt) {
            return res.status(404).json({
                message: "Prompt not found"
            });
        }

        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Name must be a non-empty string"
                });
            }
            updates.name = name.trim();
        }

        if (input !== undefined) {
            if (typeof input !== "string" || !input.trim()) {
                return res.status(400).json({
                    message: "Input must be a non-empty string"
                });
            }
            updates.input = input.trim();
        }

        if (expectedBehavior !== undefined) {
            if (
                typeof expectedBehavior !== "string" ||
                !expectedBehavior.trim()
            ) {
                return res.status(400).json({
                    message: "Expected behavior must be a non-empty string"
                });
            }
            updates.expectedBehavior = expectedBehavior.trim();
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be a boolean"
                });
            }
            updates.isActive = isActive;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update"
            });
        }

        const testCase = await PromptTestCase.findOneAndUpdate(
            { _id: testCaseId, prompt: promptId },
            updates,
            { new: true, runValidators: true }
        );

        if (!testCase) {
            return res.status(404).json({
                message: "Test case not found"
            });
        }

        return res.status(200).json({
            message: "Test case updated successfully",
            data: testCase
        });

    } catch (error) {
        console.error("Update test case error:", error.message);

        return res.status(500).json({
            message: "Failed to update test case"
        });
    }
};

const deleteTestCase = async (req, res) => {
    try {
        const { promptId, testCaseId } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(promptId) ||
            !mongoose.Types.ObjectId.isValid(testCaseId)
        ) {
            return res.status(400).json({
                message: "Invalid prompt ID or test case ID"
            });
        }

        const prompt = await Prompt.findById(promptId);

        if (!prompt) {
            return res.status(404).json({
                message: "Prompt not found"
            });
        }

        const testCase = await PromptTestCase.findOneAndDelete({
            _id: testCaseId,
            prompt: promptId
        });

        if (!testCase) {
            return res.status(404).json({
                message: "Test case not found"
            });
        }

        return res.status(200).json({
            message: "Test case deleted successfully"
        });

    } catch (error) {
        console.error("Delete test case error:", error.message);

        return res.status(500).json({
            message: "Failed to delete test case"
        });
    }
};

export { createTestCase, getTestCases, updateTestCase, deleteTestCase };