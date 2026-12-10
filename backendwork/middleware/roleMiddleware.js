
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check whether user information exists
            if (!req.user || !req.user.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized. Please login first."
                });
            }

            // Check user role
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You do not have permission."
                });
            }

            next();

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    };
};

export default roleMiddleware;
