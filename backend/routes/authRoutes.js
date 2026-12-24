const express = require("express");

const {
    register,
    login,
    getMe,
    getAdmin
} = require("../controllers/authController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/me", protect, getMe);

// Admin route
router.get("/admin", protect, authorize("admin"), getAdmin);

module.exports = router;