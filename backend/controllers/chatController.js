
const { generateAIResponse } = require("../services/aiService");

const sendMessage = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message",
            });
        }

        const aiResponse = await generateAIResponse(message);

        return res.status(200).json({
            success: true,
            userMessage: message,
            aiResponse: aiResponse,
        });

    } catch (error) {
        console.error("Chat Controller Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI response",
        });
    }
};

module.exports = { sendMessage };
