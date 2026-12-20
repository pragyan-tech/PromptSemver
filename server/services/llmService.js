const generateResponse = async (promptContent, input) => {
    if (!process.env.OPENROUTER_API_KEY) {
        throw new Error("OpenRouter API key is not configured");
    }

    let response;

    try {
        response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                },
                signal: AbortSignal.timeout(30000),
                body: JSON.stringify({
                    model: "openrouter/free",
                    messages: [
                        {
                            role: "system",
                            content: promptContent
                        },
                        {
                            role: "user",
                            content: input
                        }
                    ],
                    max_tokens: 500
                })
            }
        );
    } catch (error) {
        if (error.name === "TimeoutError" || error.name === "AbortError") {
            throw new Error("LLM request timed out");
        }

        throw new Error("Unable to connect to OpenRouter");
    }

    const responseBody = await response.text();

    let data;

    try {
        data = JSON.parse(responseBody);
    } catch {
        throw new Error(
            `OpenRouter returned an invalid response (HTTP ${response.status})`
        );
    }

    if (!response.ok) {
        console.error("OpenRouter API error:", response.status, data.error?.message);
        throw new Error("Failed to generate LLM response");
    }

    const generatedText = data.choices?.[0]?.message?.content;

    if (typeof generatedText !== "string" || !generatedText.trim()) {
        throw new Error("LLM returned an empty response");
    }

    return generatedText.trim();
};

export { generateResponse };