
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createSession,
    getSessions,
    getSessionMessages
} = require("../controllers/sessionController");

// Create a new conversation
router.post("/", protect, createSession);

// Get all conversations
router.get("/", protect, getSessions);

// Get messages from a selected conversation
router.get("/:sessionId/messages", protect, getSessionMessages);

module.exports = router;
