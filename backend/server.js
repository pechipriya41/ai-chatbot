
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Test route
app.get("/test", (req, res) => {
    res.send("Test route is working!");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/chat", chatRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is running successfully!");
});

// Start server after MongoDB connection
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Backend server running on http://localhost:${PORT}`);
    });
};

startServer();
