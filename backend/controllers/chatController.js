
const { generateAIResponse } = require("../services/aiService");
const Session = require("../models/Session");
const Message = require("../models/Message");

const sendMessage = async (req, res) => {
    try {
        const { message, sessionId } = req.body;

        if (
            !message ||
            typeof message !== "string" ||
            !message.trim() ||
            !sessionId
        ) {
            return res.status(400).json({
                success: false,
                message: "Message and session ID are required"
            });
        }

        // Verify that the conversation belongs to this user
        const session = await Session.findOne({
            _id: sessionId,
            userId: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        // Save the user's message
        const userMessage = await Message.create({
            sessionId,
            role: "user",
            content: message.trim()
        });

        // Generate AI response
        const aiResponse = await generateAIResponse(message.trim());

        // Save the AI response
        const assistantMessage = await Message.create({
            sessionId,
            role: "assistant",
            content: aiResponse
        });

        // Update conversation title and timestamp
        if (session.title === "New Chat") {
            session.title = message.trim().substring(0, 30);
        }

        await session.save();

        // Broadcast messages to other clients in this conversation
        const io = req.app.get("io");

        if (io) {
            io.to(`session:${sessionId}`).emit("new_message", {
                sessionId,
                userMessage,
                assistantMessage
            });
        }

        // Return response to the sender
        return res.status(200).json({
            success: true,
            userMessage,
            assistantMessage,
            aiResponse
        });

    } catch (error) {
        console.error("Chat Controller Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI response"
        });
    }
};

module.exports = { sendMessage };
