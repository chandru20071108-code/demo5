
import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns";
import app from "./App.js";
dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

mongoose.set("sanitizeFilter", true);

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env file");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing in .env file");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Atlas Connected");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log("Authentication routes: /api/auth");
            console.log("User routes: /api/users");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
