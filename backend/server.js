const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
// Models
require("./models/User");
require("./models/Profile");
require("./models/Client");
require("./models/Opportunity");
require("./models/Interaction");

const app = express();

// Middlewares
app.use(cors());
// API routes
app.use(express.json());
app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "SmartCRM API is running"
    });
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server after database connection
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});