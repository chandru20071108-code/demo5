
import { rateLimit } from "express-rate-limit";

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5, // Maximum 5 login attempts
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    },

    handler: (req, res) => {
        return res.status(429).json({
            success: false,
            message: "Too many login attempts. Please try again after 15 minutes."
        });
    }
});

export default loginRateLimiter;
