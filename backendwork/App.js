import taskRoutes from "./routes/taskRoutes.js";
import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import cors from "cors";

import authRoutes from "./routes/authroute.js";
import userRoute from "./routes/userroute.js";

const app = express();

app.use(helmet());

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Demo5 Backend is running successfully!",
        database:
            mongoose.connection.readyState === 1
                ? "MongoDB Atlas Connected"
                : "MongoDB Disconnected"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoute);
app.use("/api/tasks", taskRoutes);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
});

export default app;
