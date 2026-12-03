
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: true
        },

        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true
        },

        rating: {
            type: String,
            enum: ["like", "dislike", null],
            default: null
        },

        feedback: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Database index for faster message retrieval
messageSchema.index({ sessionId: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);