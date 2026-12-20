const API_URL = "http://localhost:5000/api";

const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};

export const getPrompts = () => request("/prompts");

export const getPromptById = (id) => request(`/prompts/${id}`);

export const createPrompt = (payload) =>
    request("/prompts", {
        method: "POST",
        body: JSON.stringify(payload)
    });

export const updatePrompt = (id, payload) =>
    request(`/prompts/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
    });

export const deletePrompt = (id) =>
    request(`/prompts/${id}`, {
        method: "DELETE"
    });

export const getPromptVersions = (id) =>
    request(`/prompts/${id}/versions`);

export const createPromptVersion = (id, payload) =>
    request(`/prompts/${id}/versions`, {
        method: "POST",
        body: JSON.stringify(payload)
    });

export const getTestCases = (id) => request(`/test-cases/${id}`);

export const createTestCase = (id, payload) =>
    request(`/test-cases/${id}`, {
        method: "POST",
        body: JSON.stringify(payload)
    });

export const updateTestCase = (promptId, testCaseId, payload) =>
    request(`/test-cases/${promptId}/${testCaseId}`, {
        method: "PUT",
        body: JSON.stringify(payload)
    });

export const deleteTestCase = (promptId, testCaseId) =>
    request(`/test-cases/${promptId}/${testCaseId}`, {
        method: "DELETE"
    });

export const evaluatePrompt = (id, version) =>
    request(`/evaluations/${id}`, {
        method: "POST",
        body: JSON.stringify({ version })
    });

export const getEvaluationHistory = (id) =>
    request(`/evaluations/${id}`);