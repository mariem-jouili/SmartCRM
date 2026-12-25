
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const profileRoutes = require("./routes/profileRoutes");
const clientRoutes = require("./routes/clientRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const interactionRoutes = require("./routes/interactionRoutes");

// Models
require("./models/User");
require("./models/Profile");
require("./models/Client");
require("./models/Opportunity");
require("./models/Interaction");

const app = express();

// Allowed origins
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

// Middlewares
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/interactions", interactionRoutes);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "SmartCRM API is running"
    });
});

module.exports = app;
