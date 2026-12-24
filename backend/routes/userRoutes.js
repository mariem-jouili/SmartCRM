const express = require("express");

const {
    getUsers,
    getUserById,
    updateUserRole,
    deleteUser
} = require("../controllers/userController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all user management routes
router.use(protect);
router.use(authorize("admin"));

// User management routes
router.get("/", getUsers);
router.get("/:id", getUserById);
router.patch("/:id/role", updateUserRole);
router.delete("/:id", deleteUser);

module.exports = router;