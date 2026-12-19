import mongoose from "mongoose";

const promptSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Prompt title is required"],
            trim: true
        },
        identifier: {
            type: String,
            required: [true, "Prompt identifier is required"],
            unique: true,
            lowercase: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        tags: {
            type: [String],
            default: []
        },
        latestVersion: {
            type: String,
            required: true,
            default: "1.0.0"
        }
    },
    {
        timestamps: true
    }
);

const Prompt = mongoose.model("Prompt", promptSchema);

export default Prompt;