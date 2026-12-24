
const express = require("express");

const {
    createOpportunity,
    getOpportunities,
    getOpportunityById,
    updateOpportunity,
    deleteOpportunity
} = require("../controllers/opportunityController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all opportunity routes
router.use(protect);

// Create an opportunity
router.post("/", authorize("user"), createOpportunity);

// Get all accessible opportunities
router.get("/", authorize("admin", "user"), getOpportunities);

// Get an opportunity by ID
router.get("/:id", authorize("admin", "user"), getOpportunityById);

// Update an opportunity
router.patch("/:id", authorize("user"), updateOpportunity);

// Delete an opportunity
router.delete("/:id", authorize("user"), deleteOpportunity);

module.exports = router;
