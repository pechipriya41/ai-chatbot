
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { sendMessage } = require("../controllers/chatController");

// Send a message (login required)
router.post("/", protect, sendMessage);

module.exports = router;
