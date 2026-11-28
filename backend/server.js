
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: [
        "http://localhost:3000",
        "http://localhost:3001"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Request Monitor
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Test route
app.get("/test", (req, res) => {
    res.send("Test route is working!");
});

// Authentication API
app.use("/api/auth", authRoutes);

// Conversation API
app.use("/api/sessions", sessionRoutes);

// AI Chat API
app.use("/api/chat", chatRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is running successfully!");
});

// Start server after MongoDB connection
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `Backend server running on http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
