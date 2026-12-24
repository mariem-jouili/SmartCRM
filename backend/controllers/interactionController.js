
const mongoose = require("mongoose");
const Interaction = require("../models/Interaction");
const Client = require("../models/Client");

// Build access filter based on user role
const getAccessFilter = async (user) => {
    if (user.role === "admin") {
        return {};
    }

    const clientIds = await Client.find({
        salesAgents: user._id
    }).distinct("_id");

    return {
        user: user._id,
        client: { $in: clientIds }
    };
};

// Create an interaction
const createInteraction = async (req, res) => {
    try {
        const { type, description, date, client } = req.body;

        if (!type || !description || !client) {
            return res.status(400).json({
                message: "Type, description and client are required"
            });
        }

        if (!mongoose.isValidObjectId(client)) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        const existingClient = await Client.findById(client);

        if (!existingClient) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        const isAssigned = existingClient.salesAgents.some(
            agent => agent.toString() === req.user._id.toString()
        );

        if (!isAssigned) {
            return res.status(403).json({
                message: "You are not assigned to this client"
            });
        }

        const interaction = await Interaction.create({
            type,
            description,
            date,
            client,
            user: req.user._id
        });

        await interaction.populate([
            { path: "client", select: "name email company" },
            { path: "user", select: "name email role" }
        ]);

        return res.status(201).json({
            message: "Interaction created successfully",
            interaction
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get all accessible interactions
const getInteractions = async (req, res) => {
    try {
        const filter = await getAccessFilter(req.user);

        const interactions = await Interaction.find(filter)
            .populate("client", "name email company")
            .populate("user", "name email role")
            .sort({ date: -1 });

        return res.status(200).json({ interactions });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get an interaction by ID
const getInteractionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid interaction ID"
            });
        }

        const filter = await getAccessFilter(req.user);

        const interaction = await Interaction.findOne({
            _id: id,
            ...filter
        })
            .populate("client", "name email company")
            .populate("user", "name email role");

        if (!interaction) {
            return res.status(404).json({
                message: "Interaction not found"
            });
        }

        return res.status(200).json({ interaction });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Update an interaction
const updateInteraction = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid interaction ID"
            });
        }

        const filter = await getAccessFilter(req.user);

        const allowedFields = ["type", "description", "date"];
        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const interaction = await Interaction.findOneAndUpdate(
            { _id: id, ...filter },
            updates,
            { returnDocument: "after", runValidators: true }
        )
            .populate("client", "name email company")
            .populate("user", "name email role");

        if (!interaction) {
            return res.status(404).json({
                message: "Interaction not found"
            });
        }

        return res.status(200).json({
            message: "Interaction updated successfully",
            interaction
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Delete an interaction
const deleteInteraction = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid interaction ID"
            });
        }

        const filter = await getAccessFilter(req.user);

        const interaction = await Interaction.findOneAndDelete({
            _id: id,
            ...filter
        });

        if (!interaction) {
            return res.status(404).json({
                message: "Interaction not found"
            });
        }

        return res.status(200).json({
            message: "Interaction deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    createInteraction,
    getInteractions,
    getInteractionById,
    updateInteraction,
    deleteInteraction
};
