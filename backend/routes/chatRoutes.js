
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const {
    sendMessage,
    rateMessage,
    saveMessageFeedback
} = require("../controllers/chatController");

// Send a message (login required)
router.post("/", protect, sendMessage);

// Rate an AI response (login required)
router.put("/:messageId/rating", protect, rateMessage);

// Save written feedback for an AI response (login required)
router.put("/:messageId/feedback", protect, saveMessageFeedback);

module.exports = router;
