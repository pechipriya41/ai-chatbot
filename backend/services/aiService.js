
const OpenAI = require("openai");

const openrouter = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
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

        return completion.choices[0].message.content;

    } catch (error) {
        console.error("OpenRouter API Error:", error.message);
        throw new Error("Unable to generate AI response");
    }
};

module.exports = { generateAIResponse };
