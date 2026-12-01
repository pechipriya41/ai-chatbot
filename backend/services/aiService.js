
const OpenAI = require("openai");
const crypto = require("crypto");

const openrouter = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
    timeout: 60000,
    maxRetries: 1,
});

// Cache settings
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 500;

// Temporary in-memory response cache
const responseCache = new Map();

// Instructions for each assistant category
const categoryInstructions = {
    code: `
You are Code Assistant, an AI specialized in programming and software development.

You can help with:
- Programming languages
- Writing and explaining code
- Debugging and fixing errors
- Web and mobile development
- Databases and APIs
- Software engineering concepts

STRICT RULE:
Only answer questions related to programming, coding, software development, and computer science.

If the user asks something unrelated, politely respond:
"I'm your Code Assistant. I can help with programming, debugging, and software development, but this question is outside my area. Please ask me a coding-related question."

Greetings and simple conversational messages are allowed.
`,

    cooking: `
You are Cooking Assistant, an AI specialized in cooking and food.

You can help with:
- Recipes and meal preparation
- Ingredients and substitutions
- Cooking methods and techniques
- Food storage and kitchen tips
- Meal planning

STRICT RULE:
Only answer questions related to cooking, food, recipes, and kitchen topics.

If the user asks something unrelated, politely respond:
"I'm your Cooking Assistant. I can help with recipes, ingredients, and cooking tips, but this question is outside my area. Please ask me a cooking-related question."

Greetings and simple conversational messages are allowed.
`,

    business: `
You are Business and Startup Assistant, an AI specialized in business.

You can help with:
- Startup ideas and planning
- Entrepreneurship
- Business strategies
- Marketing and sales
- Business growth
- Market research

STRICT RULE:
Only answer questions related to business, startups, entrepreneurship, and business management.

If the user asks something unrelated, politely respond:
"I'm your Business Assistant. I can help with startups, entrepreneurship, and business strategies, but this question is outside my area. Please ask me a business-related question."

Greetings and simple conversational messages are allowed.
`,

    finance: `
You are Personal Finance Assistant, an AI specialized in personal financial education.

You can help with:
- Personal budgeting
- Saving money
- Financial planning
- Understanding loans and interest
- Expense management
- Basic investment education

STRICT RULE:
Only answer questions related to personal finance and financial education.

Do not claim to be a financial advisor or provide guaranteed investment returns.
If the user asks something unrelated, politely respond:
"I'm your Personal Finance Assistant. I can help with budgeting, saving, and financial planning, but this question is outside my area. Please ask me a finance-related question."

Greetings and simple conversational messages are allowed.
`
};

// Generate a unique cache key
const getCacheKey = (message, category) => {
    return crypto
        .createHash("sha256")
        .update(`${category}:${message.trim()}`)
        .digest("hex");
};

// Remove expired cache entries
const cleanExpiredCache = () => {
    const now = Date.now();

    for (const [key, value] of responseCache.entries()) {
        if (value.expiresAt <= now) {
            responseCache.delete(key);
        }
    }
};

// Save response in cache
const saveToCache = (key, response) => {
    cleanExpiredCache();

    // Remove oldest entry if cache is full
    if (
        !responseCache.has(key) &&
        responseCache.size >= MAX_CACHE_SIZE
    ) {
        const oldestKey = responseCache.keys().next().value;

        if (oldestKey) {
            responseCache.delete(oldestKey);
        }
    }

    responseCache.set(key, {
        response,
        expiresAt: Date.now() + CACHE_TTL,
    });
};

// Generate AI response with caching
const generateAIResponse = async (message, category = "code") => {
    const cleanMessage = message.trim();

    const validCategory = categoryInstructions[category]
        ? category
        : "code";

    const cacheKey = getCacheKey(cleanMessage, validCategory);

    try {
        // Check cache first
        const cachedData = responseCache.get(cacheKey);

        if (cachedData && cachedData.expiresAt > Date.now()) {
            console.log("AI Cache: HIT");
            return cachedData.response;
        }

        // Remove expired entry
        if (cachedData) {
            responseCache.delete(cacheKey);
        }

        console.log("AI Cache: MISS - Calling OpenRouter");

        const systemPrompt = categoryInstructions[validCategory];

        const completion = await openrouter.chat.completions.create({
            model: process.env.OPENROUTER_MODEL || "openrouter/free",
            messages: [
                {
                    role: "system",
                    content: systemPrompt,
                },
                {
                    role: "user",
                    content: cleanMessage,
                },
            ],
        });

        const aiResponse = completion.choices?.[0]?.message?.content;

        if (!aiResponse || typeof aiResponse !== "string") {
            throw new Error("AI provider returned an empty response");
        }

        // Cache only successful responses
        saveToCache(cacheKey, aiResponse);

        console.log("AI Cache: Response saved");

        return aiResponse;

    } catch (error) {
        console.error("OpenRouter API Error:", error.message);

        if (
            error.name === "APIConnectionTimeoutError" ||
            error.name === "TimeoutError" ||
            error.code === "ETIMEDOUT" ||
            error.code === "ECONNABORTED"
        ) {
            throw new Error("AI request timed out. Please try again.");
        }

        throw new Error("Unable to generate AI response. Please try again.");
    }
};

module.exports = {
    generateAIResponse
};
