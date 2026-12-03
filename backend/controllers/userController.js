
const User = require("../models/User");

// Get logged-in user's preferences
const getPreferences = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("name preferredName assistantName theme preferences");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        console.error("Get Preferences Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load user preferences."
        });
    }
};

// Update logged-in user's preferences
const updatePreferences = async (req, res) => {
    try {
        const { preferredName, assistantName, theme, notifications, responseStyle } = req.body;

        const allowedThemes = ["dark", "light"];
        const allowedStyles = ["friendly", "professional", "concise"];

        if (theme !== undefined && !allowedThemes.includes(theme)) {
            return res.status(400).json({
                success: false,
                message: "Invalid theme."
            });
        }

        if (responseStyle !== undefined && !allowedStyles.includes(responseStyle)) {
            return res.status(400).json({
                success: false,
                message: "Invalid response style."
            });
        }

        if (notifications !== undefined && typeof notifications !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Notifications must be true or false."
            });
        }

        const updates = {};

        if (preferredName !== undefined) {
            if (typeof preferredName !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Preferred name must be text."
                });
            }

            updates.preferredName = preferredName.trim();
        }

        if (assistantName !== undefined) {
            if (typeof assistantName !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Assistant name must be text."
                });
            }

            const cleanAssistantName = assistantName.trim();
            if (!cleanAssistantName || cleanAssistantName.length > 40) {
                return res.status(400).json({
                    success: false,
                    message: "Assistant name must be between 1 and 40 characters."
                });
            }

            updates.assistantName = cleanAssistantName;
        }

        if (theme !== undefined) {
            updates.theme = theme;
        }

        if (notifications !== undefined) {
            updates["preferences.notifications"] = notifications;
        }

        if (responseStyle !== undefined) {
            updates["preferences.responseStyle"] = responseStyle;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("name preferredName assistantName theme preferences");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Preferences updated successfully.",
            user
        });

    } catch (error) {
        console.error("Update Preferences Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update user preferences."
        });
    }
};

module.exports = {
    getPreferences,
    updatePreferences
};
