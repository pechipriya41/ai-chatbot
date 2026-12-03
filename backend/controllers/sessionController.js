const mongoose = require("mongoose");
const Session = require("../models/Session");
const Message = require("../models/Message");

// Create a new conversation
const createSession = async (req, res) => {
    try {
        const { category } = req.body;

        const allowedCategories = [
            "code",
            "cooking",
            "business",
            "finance"
        ];

        if (category && !allowedCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat category"
            });
        }

        const session = await Session.create({
            userId: req.user.id,
            title: "New Chat",
            category: category || "code"
        });

        return res.status(201).json({
            success: true,
            session
        });

    } catch (error) {
        console.error("Create Session Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create conversation"
        });
    }
};

// Get only conversations that contain at least one message
const getSessions = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const sessions = await Session.aggregate([
            {
                $match: {
                    userId
                }
            },
            {
                $lookup: {
                    from: Message.collection.name,
                    localField: "_id",
                    foreignField: "sessionId",
                    as: "messages"
                }
            },
            {
                $match: {
                    "messages.0": { $exists: true }
                }
            },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    category: 1,
                    createdAt: 1,
                    updatedAt: 1
                }
            },
            {
                $sort: {
                    updatedAt: -1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            sessions
        });

    } catch (error) {
        console.error("Get Sessions Error:", error);

        return res.status(500).json({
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
            .select("_id sessionId role content rating feedback createdAt")
            .sort({ createdAt: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            messages
        });

    } catch (error) {
        console.error("Get Session Messages Error:", error);

        return res.status(500).json({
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