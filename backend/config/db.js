
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        console.log("Connecting to MongoDB Atlas...");

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000,
            family: 4
        });

        console.log("MongoDB Atlas Connected Successfully!");

    } catch (error) {
        console.error("MongoDB Connection Failed!");
        console.error("Main error:", error.message);

        // Show the detailed error for each Atlas server
        if (error.reason && error.reason.servers) {
            for (const [address, server] of error.reason.servers) {
                console.log("\nServer:", address);
                console.log("Error:", server.error?.message);
                console.log("Cause:", server.error?.cause?.message);
            }
        }

        process.exit(1);
    }
};

module.exports = connectDB;
