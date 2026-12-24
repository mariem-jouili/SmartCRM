const mongoose = require("mongoose");
const User = require("../models/User");
const Profile = require("../models/Profile");
const Client = require("../models/Client");
const Opportunity = require("../models/Opportunity");
const Interaction = require("../models/Interaction");

// Get all users
const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json(users);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve users"
        });
    }
};

// Get user by ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve user"
        });
    }
};

// Update user role
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (!["admin", "user"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        if (req.user._id.toString() === id) {
            return res.status(403).json({
                message: "You cannot change your own role"
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User role updated successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update user role"
        });
    }
};
// Delete user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (req.user._id.equals(id)) {
            return res.status(403).json({
                message: "You cannot delete your own account"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Check related documents
        const [profile, client, opportunity, interaction] =
            await Promise.all([
                Profile.exists({ user: id }),
                Client.exists({ salesAgents: id }),
                Opportunity.exists({ assignedTo: id }),
                Interaction.exists({ user: id })
            ]);

        if (profile || client || opportunity || interaction) {
            return res.status(409).json({
                message: "Cannot delete user with related documents"
            });
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete user"
        });
    }
};
module.exports = {
    getUsers,
    getUserById,
    updateUserRole,
    deleteUser
};
