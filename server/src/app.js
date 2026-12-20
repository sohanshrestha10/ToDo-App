const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");
const app = express();


// CORS configuration
app.use(
  cors({
    origin: [
      "http://127.0.0.1:5173",
      "http://localhost:5173",
    ],
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Collaborative To-Do API is running.",
  });
});


// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
// Error handling
app.use(notFound);
app.use(errorHandler);
module.exports = app;

