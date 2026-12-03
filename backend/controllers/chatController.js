
const mongoose = require("mongoose");
const { generateAIResponse } = require("../services/aiService");
const Session = require("../models/Session");
const Message = require("../models/Message");

const MAX_MESSAGE_LENGTH = 10000;

// Send a chat message
const sendMessage = async (req, res) => {
    try {
        const { message, sessionId } = req.body || {};

        // Validate message
        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        const cleanMessage = message.trim();

        if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 10,000 characters."
            });
        }

        // Validate MongoDB session ID
        if (
            typeof sessionId !== "string" ||
            !mongoose.isObjectIdOrHexString(sessionId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID."
            });
        }

        // Verify conversation ownership
        const session = await Session.findOne({
            _id: sessionId,
            userId: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });
        }

        // Save user message
        const userMessage = await Message.create({
            sessionId,
            role: "user",
            content: cleanMessage
        });

        // Generate AI response for selected category
        const aiResponse = await generateAIResponse(
            cleanMessage,
            session.category
        );

        // Save assistant response
        const assistantMessage = await Message.create({
            sessionId,
            role: "assistant",
            content: aiResponse
        });

        // Update conversation title
        if (session.title === "New Chat") {
            session.title = cleanMessage.substring(0, 30);
        }

        await session.save();

        // Broadcast to connected clients
        const io = req.app.get("io");

        if (io) {
            io.to(`session:${sessionId}`).emit("new_message", {
                sessionId,
                userMessage,
                assistantMessage
            });
        }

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
            message: "Failed to generate AI response. Please try again."
        });
    }
};

// Save Like or Dislike rating
const rateMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { rating } = req.body || {};

        // Validate message ID
        if (!mongoose.isObjectIdOrHexString(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID."
            });
        }

        // Validate rating
        if (!["like", "dislike"].includes(rating)) {
            return res.status(400).json({
                success: false,
                message: "Rating must be like or dislike."
            });
        }

        const message = await Message.findById(messageId);

        if (!message || message.role !== "assistant") {
            return res.status(404).json({
                success: false,
                message: "AI response not found."
            });
        }

        // Verify that the message belongs to this user
        const session = await Session.findOne({
            _id: message.sessionId,
            userId: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });
        }

        message.rating = rating;
        await message.save();

        return res.status(200).json({
            success: true,
            message: "Rating saved successfully",
            ratedMessage: message
        });

    } catch (error) {
        console.error("Rate Message Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to save rating."
        });
    }
};

// Save written feedback for an AI response
const saveMessageFeedback = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { feedback } = req.body || {};

        if (!mongoose.isObjectIdOrHexString(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID."
            });
        }

        if (typeof feedback !== "string" || !feedback.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your feedback."
            });
        }

        const cleanFeedback = feedback.trim();
        if (cleanFeedback.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Feedback cannot exceed 2,000 characters."
            });
        }

        const message = await Message.findById(messageId);
        if (!message || message.role !== "assistant") {
            return res.status(404).json({
                success: false,
                message: "AI response not found."
            });
        }

        const session = await Session.findOne({
            _id: message.sessionId,
            userId: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found."
            });
        }

        message.feedback = cleanFeedback;
        await message.save();

        return res.status(200).json({
            success: true,
            message: "Feedback saved successfully.",
            feedbackMessage: message
        });
    } catch (error) {
        console.error("Save Message Feedback Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to save feedback."
        });
    }
};

module.exports = {
    sendMessage,
    rateMessage,
    saveMessageFeedback
};
