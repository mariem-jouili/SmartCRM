const express = require("express");

const {
    createProfile,
    getMyProfile,
    updateMyProfile,
    deleteMyProfile,
    getProfiles
} = require("../controllers/profileController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all profile routes
router.use(protect);

// Personal profile routes
router.post("/", createProfile);
router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);
router.delete("/me", deleteMyProfile);

// Admin route
router.get("/", authorize("admin"), getProfiles);

module.exports = router;