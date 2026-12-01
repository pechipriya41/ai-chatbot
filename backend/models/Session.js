
const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      default: "New Chat",
      trim: true
    },

    category: {
      type: String,
      enum: [
        "code",
        "cooking",
        "business",
        "finance"
      ],
      default: "code"
    }
  },
  {
    timestamps: true
  }
);

// Database index for faster session retrieval
sessionSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model("Session", sessionSchema);
