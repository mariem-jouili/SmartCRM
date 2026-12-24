
const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");
const Client = require("../models/Client");

// Build access filter
const getAccessFilter = async (user) => {
    if (user.role === "admin") {
        return {};
    }

    const clients = await Client.find({
        salesAgents: user._id
    }).select("_id");

    return {
        assignedTo: user._id,
        client: { $in: clients.map(client => client._id) }
    };
};

// Create an opportunity
const createOpportunity = async (req, res) => {
    try {
        const {
            title,
            description,
            amount,
            status,
            client,
            expectedCloseDate
        } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            !mongoose.isObjectIdOrHexString(client)
        ) {
            return res.status(400).json({
                message: "Invalid or missing opportunity data"
            });
        }

        const existingClient = await Client.findOne({
            _id: client,
            salesAgents: req.user._id
        });

        if (!existingClient) {
            return res.status(404).json({
                message: "Client not found or not assigned to you"
            });
        }

        const opportunity = await Opportunity.create({
            title,
            description,
            amount,
            status,
            client,
            assignedTo: req.user._id,
            expectedCloseDate
        });

        await opportunity.populate([
            { path: "client", select: "name company email" },
            { path: "assignedTo", select: "name email role" }
        ]);

        res.status(201).json({
            message: "Opportunity created successfully",
            opportunity
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Get all accessible opportunities
const getOpportunities = async (req, res) => {
    try {
        const filter = await getAccessFilter(req.user);

        const opportunities = await Opportunity.find(filter)
            .populate("client", "name company email")
            .populate("assignedTo", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json(opportunities);
    } catch (error) {
        handleError(res, error);
    }
};

// Get an opportunity by ID
const getOpportunityById = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid opportunity ID"
            });
        }

        const filter = await getAccessFilter(req.user);
        filter._id = req.params.id;

        const opportunity = await Opportunity.findOne(filter)
            .populate("client", "name company email")
            .populate("assignedTo", "name email role");

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json(opportunity);
    } catch (error) {
        handleError(res, error);
    }
};

// Update an opportunity
const updateOpportunity = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid opportunity ID"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "amount",
            "status",
            "expectedCloseDate"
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

        if (
            updates.amount !== undefined &&
            (
                typeof updates.amount !== "number" ||
                !Number.isFinite(updates.amount) ||
                updates.amount < 0
            )
        ) {
            return res.status(400).json({
                message: "Invalid opportunity amount"
            });
        }

        const filter = await getAccessFilter(req.user);
        filter._id = req.params.id;

        const opportunity = await Opportunity.findOneAndUpdate(
            filter,
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
            .populate("client", "name company email")
            .populate("assignedTo", "name email role");

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json({
            message: "Opportunity updated successfully",
            opportunity
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Delete an opportunity
const deleteOpportunity = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid opportunity ID"
            });
        }

        const filter = await getAccessFilter(req.user);
        filter._id = req.params.id;

        const opportunity = await Opportunity.findOneAndDelete(
            filter
        );

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json({
            message: "Opportunity deleted successfully"
        });
    } catch (error) {
        handleError(res, error);
    }
};

// Handle database errors
const handleError = (res, error) => {
    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            message: "Invalid opportunity data"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Opportunity already exists"
        });
    }

    console.error(error.name);

    return res.status(500).json({
        message: "Internal server error"
    });
};

module.exports = {
    createOpportunity,
    getOpportunities,
    getOpportunityById,
    updateOpportunity,
    deleteOpportunity
};
