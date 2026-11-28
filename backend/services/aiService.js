
const OpenAI = require("openai");

const openrouter = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
    timeout: 30000,
    maxRetries: 1,
});

const generateAIResponse = async (message) => {
    try {
        const completion = await openrouter.chat.completions.create({
            model: process.env.OPENROUTER_MODEL || "openrouter/free",
            messages: [
                {
                    role: "user",
                    content: message,
                },
            ],
        });

        const aiResponse = completion.choices?.[0]?.message?.content;

        if (!aiResponse) {
            throw new Error("AI provider returned an empty response");
        }

        return aiResponse;

    } catch (error) {
        console.error("OpenRouter API Error:", error.message);

        if (error.name === "APIConnectionTimeoutError" ||
            error.name === "TimeoutError" ||
            error.code === "ETIMEDOUT" ||
            error.code === "ECONNABORTED") {
            throw new Error("AI request timed out. Please try again.");
        }

        throw new Error("Unable to generate AI response. Please try again.");
    }
};

module.exports = { generateAIResponse };
