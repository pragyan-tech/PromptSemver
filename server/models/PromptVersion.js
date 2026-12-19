import mongoose from "mongoose";

const promptVersionSchema = new mongoose.Schema(
    {
        prompt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prompt",
            required: true
        },
        version: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: [true, "Prompt content is required"]
        },
        changeType: {
            type: String,
            enum: ["INITIAL", "PATCH", "MINOR", "MAJOR"],
            required: true
        },
        changelog: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

promptVersionSchema.index(
    { prompt: 1, version: 1 },
    { unique: true }
);

const PromptVersion = mongoose.model("PromptVersion", promptVersionSchema);

export default PromptVersion;