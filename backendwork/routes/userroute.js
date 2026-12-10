
import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// --------------------------------
// GET USER PROFILE
// --------------------------------

router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        console.error("Get Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
});

// --------------------------------
// UPDATE USER PROFILE
// --------------------------------

router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { name, email } = req.body;

        if (name === undefined && email === undefined) {
            return res.status(400).json({
                success: false,
                message: "Provide name or email to update"
            });
        }

        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid name"
                });
            }

            updateData.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email"
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: req.userId }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            updateData.email = normalizedEmail;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
});

// --------------------------------
// ADMIN ONLY ROUTE
// --------------------------------

router.get(
    "/admin",
    authMiddleware,
    roleMiddleware("admin"),
    async (req, res) => {
        try {
            const users = await User.find()
                .select("-password");

            return res.status(200).json({
                success: true,
                message: "Admin access granted",
                totalUsers: users.length,
                users
            });

        } catch (error) {
            console.error("Admin Route Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch users"
            });
        }
    }
);

// --------------------------------
// USER AND ADMIN DASHBOARD
// --------------------------------

router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware("user", "admin"),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Dashboard accessed successfully",
            user: req.user
        });
    }
);

export default router;
