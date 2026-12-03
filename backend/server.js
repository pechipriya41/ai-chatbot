
require("dotenv").config();

const jwt = require("jsonwebtoken");
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const Session = require("./models/Session");

const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const chatRoutes = require("./routes/chatRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const httpServer = http.createServer(app);

// Allowed frontend origins

const configuredOrigins = [
    process.env.FRONTEND_URL,
    ...(process.env.FRONTEND_URLS || "").split(",")
]
    .filter((origin) => typeof origin === "string" && origin.trim())
    .map((origin) => origin.trim().replace(/\/+$/, ""));


const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    ...configuredOrigins
];

const corsOrigin = (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
};

// Initialize Socket.io
const io = new Server(httpServer, {
    cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"]
}
});
app.set("io", io);

// Authenticate Socket.io connections using JWT
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Authentication required"));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        socket.user = {
            id: decoded.id
        };

        next();
    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
});

// Handle authenticated Socket.io connections
io.on("connection", (socket) => {
    console.log(
        "Authenticated user connected:",
        socket.user.id
    );

    // Join a conversation-specific room
    socket.on("join_session", async (sessionId, acknowledge) => {
        try {
            if (typeof sessionId !== "string" || !sessionId.trim()) {
                return acknowledge?.({
                    success: false,
                    message: "Valid session ID is required."
                });
            }

            // Verify that the session belongs to this user
            const session = await Session.findOne({
                _id: sessionId,
                userId: socket.user.id
            })
                .select("_id")
                .lean();

            if (!session) {
                return acknowledge?.({
                    success: false,
                    message: "Session not found or access denied."
                });
            }

            // Leave previously joined conversation rooms
            for (const room of socket.rooms) {
                if (room.startsWith("session:")) {
                    socket.leave(room);
                }
            }

            // Join the requested conversation
            socket.join(`session:${sessionId}`);

            console.log(
                "User joined session:",
                sessionId
            );

            acknowledge?.({
                success: true,
                message: "Joined conversation successfully."
            });

        } catch (error) {
            console.error("Join session error:", error);

            acknowledge?.({
                success: false,
                message: "Could not join conversation."
            });
        }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
        console.log(
            "User disconnected:",
            socket.user.id
        );
    });
});

// API Rate Limiter
const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        message: "Too many requests. Please try again after one minute."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Express Middleware
app.use(cors({
    origin: corsOrigin,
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
// User Preferences API
app.use("/api/users", apiLimiter, userRoutes);
// Conversation API
app.use("/api/sessions", apiLimiter, sessionRoutes);

// AI Chat API
app.use("/api/chat", apiLimiter, chatRoutes);
// Admin Dashboard API
app.use("/api/admin", apiLimiter, adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is running successfully!");
});

// Handle unknown routes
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

        httpServer.listen(PORT, () => {
            console.log(
                `Backend server running on http://localhost:${PORT}`
            );

            console.log("Socket.io server is ready!");
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
