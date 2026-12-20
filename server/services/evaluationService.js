import Prompt from "../models/Prompt.js";
import PromptVersion from "../models/PromptVersion.js";
import PromptTestCase from "../models/PromptTestCase.js";
import Evaluation from "../models/Evaluation.js";
import { generateResponse } from "./llmService.js";
import { parseVersion } from "./semanticVersionService.js";

const evaluateOutput = async (expectedBehavior, generatedOutput) => {
    const evaluationPrompt = `
You are evaluating the quality of an AI-generated response.

Compare the generated output with the expected behavior.

Return only valid JSON in this exact format:
{
    "passed": true,
    "explanation": "Brief explanation"
}

Set passed to true only if the generated output satisfies the expected behavior.
`;

    const evaluationInput = `
Expected behavior:
${expectedBehavior}

Generated output:
${generatedOutput}
`;

    const result = await generateResponse(
        evaluationPrompt,
        evaluationInput
    );

    const start = result.indexOf("{");
    const end = result.lastIndexOf("}");

    if (start === -1 || end === -1 || end < start) {
        throw new Error("Invalid JSON response from LLM evaluator");
    }

    let parsedResult;

    try {
        parsedResult = JSON.parse(result.slice(start, end + 1));
    } catch {
        throw new Error("Unable to parse LLM evaluation response");
    }

    if (
        typeof parsedResult.passed !== "boolean" ||
        (parsedResult.explanation !== undefined &&
            typeof parsedResult.explanation !== "string")
    ) {
        throw new Error("Invalid evaluation response format");
    }

    return {
        passed: parsedResult.passed,
        explanation: parsedResult.explanation || ""
    };
};

const runEvaluation = async (promptId, version) => {
    parseVersion(version);

    const prompt = await Prompt.findById(promptId);

    if (!prompt) {
        throw new Error("PROMPT_NOT_FOUND");
    }

    const promptVersion = await PromptVersion.findOne({
        prompt: promptId,
        version
    });

    if (!promptVersion) {
        throw new Error("VERSION_NOT_FOUND");
    }

    const testCases = await PromptTestCase.find({
        prompt: promptId,
        isActive: true
    });

    if (testCases.length === 0) {
        throw new Error("NO_ACTIVE_TEST_CASES");
    }

    const results = [];

    for (const testCase of testCases) {
        let generatedOutput = "";

        try {
            generatedOutput = await generateResponse(
                promptVersion.content,
                testCase.input
            );

            const evaluation = await evaluateOutput(
                testCase.expectedBehavior,
                generatedOutput
            );

            results.push({
                testCase: testCase._id,
                input: testCase.input,
                expectedBehavior: testCase.expectedBehavior,
                generatedOutput,
                passed: evaluation.passed,
                status: evaluation.passed ? "PASSED" : "FAILED",
                explanation: evaluation.explanation
            });

        } catch (error) {
            console.error(
                `Evaluation failed for test case ${testCase._id}:`,
                error.message
            );

            results.push({
                testCase: testCase._id,
                input: testCase.input,
                expectedBehavior: testCase.expectedBehavior,
                generatedOutput,
                passed: false,
                status: "ERROR",
                explanation: `Evaluation could not be completed: ${error.message}`
            });
        }
    }

    const passedTests = results.filter(
    result => result.status === "PASSED"
    ).length;

    const failedTests = results.filter(
    result => result.status === "FAILED"
    ).length;

    const errorTests = results.filter(
    result => result.status === "ERROR"
    ).length;

    const evaluationRecord = await Evaluation.create({
        prompt: promptId,
        promptVersion: promptVersion._id,
        version: promptVersion.version,
        results,
        totalTests: results.length,
        passedTests,
        failedTests,
        errorTests
    });

    return evaluationRecord;
};

export { runEvaluation };