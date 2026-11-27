
const express = require("express");
const router = express.Router();

const { registerUser, loginUser } = require("../controllers/authController");

// Registration API
router.post("/register", registerUser);
router.post("/login", loginUser);
// Test authentication route
router.get("/", (req, res) => {
    res.send("Authentication API is working!");
});

module.exports = router;
