
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getPreferences,
    updatePreferences
} = require("../controllers/userController");

// Get user preferences
router.get("/preferences", protect, getPreferences);

// Update user preferences
router.put("/preferences", protect, updatePreferences);

module.exports = router;
