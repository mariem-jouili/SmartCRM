const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const protect = async (req, res, next) => {
    const authorization = req.headers.authorization;

    // Check Authorization header
    if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
        return res.status(401).json({
            message: "Authentication token required"
        });
    }

    // Extract JWT
    const token = authorization.split(" ")[1];

    let decoded;

    // Verify JWT
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    // Validate user ID
    if (!mongoose.isObjectIdOrHexString(decoded.id)) {
        return res.status(401).json({
            message: "Invalid token payload"
        });
    }

    try {
        // Find authenticated user
        const user = await User.findById(decoded.id)
            .select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // Attach user to request
        req.user = user;

        // Continue to the next middleware
        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { protect };