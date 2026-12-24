const mongoose = require("mongoose");

const interactionSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["call", "email", "meeting", "note"],
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: Date,
            default: Date.now
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Client",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Interaction", interactionSchema);