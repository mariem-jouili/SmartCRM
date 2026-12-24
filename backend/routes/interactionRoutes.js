
const express = require("express");

const {
    createInteraction,
    getInteractions,
    getInteractionById,
    updateInteraction,
    deleteInteraction
} = require("../controllers/interactionController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all interaction routes
router.use(protect);

// Create an interaction
router.post("/", authorize("user"), createInteraction);

// Get all accessible interactions
router.get("/", authorize("admin", "user"), getInteractions);

// Get an interaction by ID
router.get("/:id", authorize("admin", "user"), getInteractionById);

// Update an interaction
router.patch("/:id", authorize("user"), updateInteraction);

// Delete an interaction
router.delete("/:id", authorize("user"), deleteInteraction);

module.exports = router;
