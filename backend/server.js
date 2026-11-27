
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Test route
app.get("/test", (req, res) => {
    res.send("Test route is working!");
});

// Authentication API
app.use("/api/auth", authRoutes);

// Conversation API
app.use("/api/sessions", sessionRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is running successfully!");
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Backend server running on http://localhost:${PORT}`);
    });
};

startServer();
