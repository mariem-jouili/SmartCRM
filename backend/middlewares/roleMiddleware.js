const authorize = (...roles) => {
    return (req, res, next) => {

        // Check if the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        // Check user role
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied: insufficient permissions"
            });
        }

        // Continue to the next middleware
        next();
    };
};

module.exports = { authorize };