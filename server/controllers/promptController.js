import mongoose from "mongoose";
import Prompt from "../models/Prompt.js";
import PromptVersion from "../models/PromptVersion.js";
import {
    incrementVersion,
    parseVersion,
    compareVersions
} from "../services/semanticVersionService.js";
import PromptTestCase from "../models/PromptTestCase.js";

const createPrompt = async (req, res) => {
    const { title, identifier, description, tags, content } = req.body || {};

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
        (!Array.isArray(tags) ||
        !tags.every(tag => typeof tag === "string" && tag.trim()))
    ) {
        return res.status(400).json({
            success: false,
            message: "Tags must be an array of non-empty strings"
        });
    }
    if (
        title.trim().length > 100 ||
        identifier.trim().length > 100 ||
        content.trim().length > 10000 ||
        (description && description.trim().length > 500) ||
        (tags && (
            tags.length > 20 ||
            tags.some(tag => tag.trim().length > 50)
        ))
    ) {
        return res.status(400).json({
            success: false,
            message: "Input exceeds the allowed size limits"
        });
    }
    const session = await mongoose.startSession();

    try {
        let prompt;

        await session.withTransaction(async () => {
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
        const { title, description, tags } = req.body || {};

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
            (!Array.isArray(tags) ||
                !tags.every(tag => typeof tag === "string" && tag.trim()))
        ) {
            return res.status(400).json({
                success: false,
                message: "Tags must be an array of non-empty strings"
            });
        }

        if (
            (title !== undefined && title.trim().length > 100) ||
            (description !== undefined && description.trim().length > 500) ||
            (tags !== undefined && (
                tags.length > 20 ||
                tags.some(tag => tag.trim().length > 50)
            ))
        ) {
            return res.status(400).json({
                success: false,
                message: "Input exceeds the allowed size limits"
            });
        }

        const updates = {};

        if (title !== undefined) updates.title = title.trim();
        if (description !== undefined) updates.description = description.trim();
        if (tags !== undefined) updates.tags = tags.map(tag => tag.trim());

        const prompt = await Prompt.findByIdAndUpdate(
            id,
            updates,
            { returnDocument: "after", runValidators: true }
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

            await PromptTestCase.deleteMany({ prompt: id }, { session });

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

const createPromptVersion = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;
        const { content, changeType, changelog } = req.body || {};

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid prompt ID"
            });
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Prompt content is required"
            });
        }

        if (!["PATCH", "MINOR", "MAJOR"].includes(changeType)) {
            return res.status(400).json({
                success: false,
                message: "Change type must be PATCH, MINOR or MAJOR"
            });
        }

        if (changelog !== undefined && typeof changelog !== "string") {
            return res.status(400).json({
                success: false,
                message: "Changelog must be a string"
            });
        }

        if (content.trim().length > 10000 ||(changelog && changelog.trim().length > 500)) {
            return res.status(400).json({
                success: false,
                message: "Input exceeds the allowed size limits"
            });
        }

        let newVersion;

        await session.withTransaction(async () => {
            const prompt = await Prompt.findById(id).session(session);

            if (!prompt) {
                const error = new Error("PROMPT_NOT_FOUND");
                error.code = "PROMPT_NOT_FOUND";
                throw error;
            }

            try {
                parseVersion(prompt.latestVersion);
            } catch {
                const error = new Error("Stored prompt version is invalid");
                error.code = "INVALID_STORED_VERSION";
                throw error;
            }

            newVersion = incrementVersion(prompt.latestVersion, changeType);

            await PromptVersion.create(
                [{
                    prompt: prompt._id,
                    version: newVersion,
                    content: content.trim(),
                    changeType,
                    changelog: changelog?.trim() || ""
                }],
                { session }
            );

            prompt.latestVersion = newVersion;
            await prompt.save({ session });
        });

        return res.status(201).json({
            success: true,
            message: "New prompt version created successfully",
            data: {
                version: newVersion
            }
        });
    } catch (error) {
        if (error.code === "PROMPT_NOT_FOUND") {
            return res.status(404).json({
            success: false,
            message: "Prompt not found"
        });
    }
     if (error.code === "INVALID_STORED_VERSION") {
        return res.status(500).json({
            success: false,
            message: "Stored prompt version is invalid"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "This prompt version already exists"
        });
    }

        console.error("Create prompt version error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create prompt version"
        });
    } finally {
        await session.endSession();
    }
};

const getPromptVersions = async (req, res) => {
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

        const versions = await PromptVersion.find({ prompt: id });

        versions.sort((a, b) => compareVersions(b.version, a.version));

        return res.status(200).json({
            success: true,
            count: versions.length,
            data: versions
        });
    } catch (error) {
        console.error("Get prompt versions error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve prompt versions"
        });
    }
};


export { createPrompt, getPrompts, getPromptById, updatePrompt, deletePrompt, createPromptVersion, getPromptVersions };