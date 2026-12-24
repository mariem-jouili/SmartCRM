
const express = require("express");

const {
    createClient,
    getClients,
    getClientById,
    updateClient,
    deleteClient,
    assignSalesAgents
} = require("../controllers/clientController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all client routes
router.use(protect);

// Create a client
router.post("/", authorize("admin"), createClient);

// Get accessible clients
router.get("/", getClients);

// Get a client by ID
router.get("/:id", getClientById);

// Update a client
router.patch("/:id", authorize("admin"), updateClient);

// Delete a client
router.delete("/:id", authorize("admin"), deleteClient);

// Assign sales agents
router.patch(
    "/:id/sales-agents",
    authorize("admin"),
    assignSalesAgents
);

module.exports = router;
