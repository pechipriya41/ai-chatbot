
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },

        // User role and administrator access
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        // Personalization settings
        preferredName: {
            type: String,
            trim: true,
            default: ""
        },
        assistantName: {
            type: String,
            trim: true,
            maxlength: 40,
            default: "AI Chatspace"
        },
        theme: {
            type: String,
            enum: ["dark", "light"],
            default: "light"
        },
        preferences: {
            notifications: {
                type: Boolean,
                default: true
            },
            responseStyle: {
                type: String,
                enum: ["friendly", "professional", "concise"],
                default: "friendly"
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
