import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
    {
        prompt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prompt",
            required: true
        },
        promptVersion: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PromptVersion",
            required: true
        },
        version: {
            type: String,
            required: true
        },
        results: [
            {
                testCase: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "PromptTestCase",
                    required: true
                },
                input: {
                    type: String,
                    required: true
                },
                expectedBehavior: {
                    type: String,
                    required: true
                },
                generatedOutput: {
                    type: String,
                    default: ""
                },
                passed: {
                    type: Boolean,
                    default: false
                },
                status: {
                    type: String,
                    enum: ["PASSED", "FAILED", "ERROR"]
                },
                explanation: {
                    type: String,
                    default: ""
                }
            }
        ],
        totalTests: {
            type: Number,
            default: 0
        },
        passedTests: {
            type: Number,
            default: 0
        },
        failedTests: {
            type: Number,
            default: 0
        },
        errorTests: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

const Evaluation = mongoose.model("Evaluation", evaluationSchema);

export default Evaluation;