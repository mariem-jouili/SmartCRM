require("dotenv").config();
const connectDB = require("./config/db");
const app = require("./app");

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server after database connection
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});