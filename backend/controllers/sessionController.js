
const Session = require("../models/Session");
const Message = require("../models/Message");

// Create a new conversation
const createSession = async (req, res) => {
    try {
        const session = await Session.create({
            userId: req.user.id,
            title: "New Chat"
        });

        res.status(201).json({
            success: true,
            session
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create conversation"
        });
    }
};

// Get all conversations of the logged-in user
const getSessions = async (req, res) => {
    try {
        const sessions = await Session.find({
    userId: req.user.id
})
    .select("_id title createdAt updatedAt")
    .sort({ updatedAt: -1 })
    .lean();

        res.status(200).json({
            success: true,
            sessions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch conversations"
        });
    }
};

// Get messages from a selected conversation
const getSessionMessages = async (req, res) => {
    try {
        const session = await Session.findOne({
            _id: req.params.sessionId,
            userId: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        const messages = await Message.find({
    sessionId: session._id
})
    .select("_id sessionId role content createdAt")
    .sort({ createdAt: 1 })
    .lean();

        res.status(200).json({
            success: true,
            messages
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch messages"
        });
    }
};

module.exports = {
    createSession,
    getSessions,
    getSessionMessages
};
