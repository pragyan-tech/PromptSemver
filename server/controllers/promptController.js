import mongoose from "mongoose";
import Prompt from "../models/Prompt.js";
import PromptVersion from "../models/PromptVersion.js";

const createPrompt = async (req, res) => {
    const { title, identifier, description, tags, content } = req.body;

    if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof identifier !== "string" ||
        !identifier.trim() ||
        typeof content !== "string" ||
        !content.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Title, identifier and content are required"
        });
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();

    if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(normalizedIdentifier)) {
        return res.status(400).json({
            success: false,
            message: "Identifier can contain lowercase letters, numbers, hyphens and underscores"
        });
    }

    if (
        description !== undefined &&
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Description must be a string"
        });
    }

    if (
        tags !== undefined &&
        (!Array.isArray(tags) || !tags.every(tag => typeof tag === "string"))
    ) {
        return res.status(400).json({
            success: false,
            message: "Tags must be an array of strings"
        });
    }

    const session = await mongoose.startSession();

    try {
        let prompt;

        await session.withTransaction(async () => {
            const existingPrompt = await Prompt.findOne({
                identifier: normalizedIdentifier
            }).session(session);

            if (existingPrompt) {
                const error = new Error("DUPLICATE_IDENTIFIER");
                error.code = 11000;
                throw error;
            }

            [prompt] = await Prompt.create(
                [{
                    title: title.trim(),
                    identifier: normalizedIdentifier,
                    description: description?.trim() || "",
                    tags: tags?.map(tag => tag.trim()) || [],
                    latestVersion: "1.0.0"
                }],
                { session }
            );

            await PromptVersion.create(
                [{
                    prompt: prompt._id,
                    version: "1.0.0",
                    content: content.trim(),
                    changeType: "INITIAL",
                    changelog: "Initial prompt creation"
                }],
                { session }
            );
        });

        return res.status(201).json({
            success: true,
            message: "Prompt created successfully",
            data: prompt
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A prompt with this identifier already exists"
            });
        }

        console.error("Create prompt error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create prompt"
        });
    } finally {
        await session.endSession();
    }
};

const getPrompts = async (req, res) => {
    try {
        const prompts = await Prompt.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: prompts.length,
            data: prompts
        });
    } catch (error) {
        console.error("Get prompts error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch prompts"
        });
    }
};

const getPromptById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid prompt ID"
            });
        }

        const prompt = await Prompt.findById(id);

        if (!prompt) {
            return res.status(404).json({
                success: false,
                message: "Prompt not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: prompt
        });
    } catch (error) {
        console.error("Get prompt error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch prompt"
        });
    }
};

const updatePrompt = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, tags } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid prompt ID"
            });
        }

        if (
            title === undefined &&
            description === undefined &&
            tags === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required for update"
            });
        }

        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({
                success: false,
                message: "Title must be a non-empty string"
            });
        }

        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Description must be a string"
            });
        }

        if (
            tags !== undefined &&
            (!Array.isArray(tags) || !tags.every(tag => typeof tag === "string"))
        ) {
            return res.status(400).json({
                success: false,
                message: "Tags must be an array of strings"
            });
        }

        const updates = {};

        if (title !== undefined) updates.title = title.trim();
        if (description !== undefined) updates.description = description.trim();
        if (tags !== undefined) updates.tags = tags.map(tag => tag.trim());

        const prompt = await Prompt.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!prompt) {
            return res.status(404).json({
                success: false,
                message: "Prompt not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Prompt updated successfully",
            data: prompt
        });
    } catch (error) {
        console.error("Update prompt error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update prompt"
        });
    }
};

const deletePrompt = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid prompt ID"
            });
        }

        let deleted = false;

        await session.withTransaction(async () => {
            const prompt = await Prompt.findById(id).session(session);

            if (!prompt) {
                return;
            }

            await PromptVersion.deleteMany(
                { prompt: id },
                { session }
            );

            await Prompt.deleteOne(
                { _id: id },
                { session }
            );

            deleted = true;
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Prompt not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Prompt and its versions deleted successfully"
        });
    } catch (error) {
        console.error("Delete prompt error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete prompt"
        });
    } finally {
        await session.endSession();
    }
};

export { createPrompt, getPrompts, getPromptById, updatePrompt, deletePrompt };