const Profile = require("../models/Profile");

// Create profile
const createProfile = async (req, res) => {
    try {
        const { phone, position, bio } = req.body;

        const existingProfile = await Profile.findOne({
            user: req.user._id
        });

        if (existingProfile) {
            return res.status(409).json({
                message: "Profile already exists"
            });
        }

        const profile = await Profile.create({
            user: req.user._id,
            phone,
            position,
            bio
        });

        return res.status(201).json({
            message: "Profile created successfully",
            profile
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Profile already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to create profile"
        });
    }
};

// Get current user's profile
const getMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({
            user: req.user._id
        }).populate("user", "name email role");

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json(profile);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve profile"
        });
    }
};

// Update current user's profile
const updateMyProfile = async (req, res) => {
    try {
        const updates = {};

        for (const field of ["phone", "position", "bio"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const profile = await Profile.findOneAndUpdate(
            { user: req.user._id },
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate("user", "name email role");

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            profile
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to update profile"
        });
    }
};

// Delete current user's profile
const deleteMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOneAndDelete({
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Profile deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete profile"
        });
    }
};

// Get all profiles (admin)
const getProfiles = async (req, res) => {
    try {
        const profiles = await Profile.find()
            .populate("user", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json(profiles);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve profiles"
        });
    }
};

module.exports = {
    createProfile,
    getMyProfile,
    updateMyProfile,
    deleteMyProfile,
    getProfiles
};