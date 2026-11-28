
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
// API Rate Limiter
const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 20, // Maximum 20 requests per minute
    message: {
        success: false,
        message: "Too many requests. Please try again after one minute."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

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
app.use("/api/auth", apiLimiter, authRoutes);

// Conversation API
app.use("/api/sessions", apiLimiter, sessionRoutes);

// AI Chat API
app.use("/api/chat", apiLimiter, chatRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is running successfully!");
});


// Handle unknown API routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    const statusCode = err.status || err.statusCode || 500;

    let message = "Internal server error. Please try again later.";

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large."
        });
    }

    if (statusCode >= 400 && statusCode < 500) {
        message = err.message || "Invalid request.";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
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
