
const mongoose = require("mongoose");
const Client = require("../models/Client");
const User = require("../models/User");
const Opportunity = require("../models/Opportunity");
const Interaction = require("../models/Interaction");

// Create a client
const createClient = async (req, res) => {
    try {
        const { name, email, phone, company, address } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Client name is required"
            });
        }

        const client = await Client.create({
            name,
            email,
            phone,
            company,
            address
        });

        res.status(201).json({
            message: "Client created successfully",
            client
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Get all accessible clients
const getClients = async (req, res) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { salesAgents: req.user._id };

        const clients = await Client.find(filter)
            .populate("salesAgents", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json(clients);
    } catch (error) {
        handleError(res, error);
    }
};

// Get a client by ID
const getClientById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        const filter = { _id: req.params.id };

        if (req.user.role !== "admin") {
            filter.salesAgents = req.user._id;
        }

        const client = await Client.findOne(filter)
            .populate("salesAgents", "name email role");

        if (!client) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        res.status(200).json(client);
    } catch (error) {
        handleError(res, error);
    }
};

// Update a client
const updateClient = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        const allowedFields = [
            "name", "email", "phone", "company", "address"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const client = await Client.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate("salesAgents", "name email role");

        if (!client) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        res.status(200).json({
            message: "Client updated successfully",
            client
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Delete a client
const deleteClient = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        const [opportunity, interaction] = await Promise.all([
            Opportunity.exists({ client: client._id }),
            Interaction.exists({ client: client._id })
        ]);

        if (opportunity || interaction) {
            return res.status(409).json({
                message: "Client has related opportunities or interactions"
            });
        }

        await client.deleteOne();

        res.status(200).json({
            message: "Client deleted successfully"
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Assign sales agents to a client
const assignSalesAgents = async (req, res) => {
    try {
        const { salesAgents } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        if (!Array.isArray(salesAgents)) {
            return res.status(400).json({
                message: "salesAgents must be an array"
            });
        }

        if (!salesAgents.every(id =>
            typeof id === "string" &&
            mongoose.isObjectIdOrHexString(id)
        )) {
            return res.status(400).json({
                message: "Invalid sales agent ID"
            });
        }

        const uniqueIds = [...new Set(
            salesAgents.map(id => id.toLowerCase())
        )];

        const agents = await User.find({
            _id: { $in: uniqueIds },
            role: "user"
        });

        if (agents.length !== uniqueIds.length) {
            return res.status(400).json({
                message: "One or more sales agents are invalid"
            });
        }

        const client = await Client.findByIdAndUpdate(
            req.params.id,
            { $set: { salesAgents: uniqueIds } },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate("salesAgents", "name email role");

        if (!client) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        res.status(200).json({
            message: "Sales agents assigned successfully",
            client
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Handle database errors
const handleError = (res, error) => {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid client data"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Client already exists"
        });
    }

    console.error(error.name);

    return res.status(500).json({
        message: "Internal server error"
    });
};

module.exports = {
    createClient,
    getClients,
    getClientById,
    updateClient,
    deleteClient,
    assignSalesAgents
};
