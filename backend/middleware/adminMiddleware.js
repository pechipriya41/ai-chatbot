
const User = require("../models/User");

const adminOnly = async (req, res, next) => {
    try {
        // Check whether the user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Get the user's current role from MongoDB
        const user = await User.findById(req.user.id)
            .select("role")
            .lean();

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        // Only administrators can continue
        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Administrator permission required."
            });
        }

        next();

    } catch (error) {
        console.error("Admin authorization error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not verify administrator permissions."
        });
    }
};

module.exports = adminOnly;
