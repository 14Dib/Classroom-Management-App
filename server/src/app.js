const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const instructorRoutes = require("./routes/instructorRoutes");

const studentRoutes = require("./routes/studentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/instructor", instructorRoutes);
app.use("/student", studentRoutes);

module.exports = app;