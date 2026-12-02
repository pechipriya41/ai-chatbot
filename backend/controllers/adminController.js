
const User = require("../models/User");
const Session = require("../models/Session");
const Message = require("../models/Message");

// Get dashboard analytics
const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            totalSessions,
            totalMessages,
            totalLikes,
            totalDislikes,
            categoryStats,
            recentUsers
        ] = await Promise.all([
            User.countDocuments(),
            Session.countDocuments(),
            Message.countDocuments(),
            Message.countDocuments({ rating: "like" }),
            Message.countDocuments({ rating: "dislike" }),

            Session.aggregate([
                {
                    $group: {
                        _id: "$category",
                        total: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        category: "$_id",
                        total: 1
                    }
                }
            ]),

            User.find()
                .select("name email role createdAt")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        return res.status(200).json({
            success: true,
            analytics: {
                totalUsers,
                totalSessions,
                totalMessages,
                totalLikes,
                totalDislikes,
                categoryStats,
                recentUsers
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load admin dashboard analytics."
        });
    }
};

module.exports = {
    getAdminDashboard
};
