const express = require("express");

const app = express();

const PORT = 5000;

// Middleware
app.use(express.json());

// Import student routes
const studentRoutes = require("./routes/studentRoutes");

// Welcome route
app.get("/", (req, res) => {
    res.send("Student Management System Backend");
});

// Use student routes
app.use("/api/students", studentRoutes);

// Start server
app.listen(PORT, () => {
    console.log(Server running at http://localhost:${PORT});
});