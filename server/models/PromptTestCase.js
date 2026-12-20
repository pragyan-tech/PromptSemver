import mongoose from "mongoose";

const promptTestCaseSchema = new mongoose.Schema(
    {
        prompt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prompt",
            required: true
        },
        name: {
            type: String,
            required: [true, "Test case name is required"],
            trim: true
        },
        input: {
            type: String,
            required: [true, "Test input is required"],
            trim: true
        },
        expectedBehavior: {
            type: String,
            required: [true, "Expected behavior is required"],
            trim: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

promptTestCaseSchema.index({ prompt: 1 });

const PromptTestCase = mongoose.model("PromptTestCase", promptTestCaseSchema);

export default PromptTestCase;