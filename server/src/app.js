const express = require("express");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");

const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// Display message when opening the HTTP URL
app.get("/", (req, res) => {
  res.status(200).send("API is running");
});

// Temporary error testing route
app.get("/api/test-error", (req, res, next) => {
  const error = new Error("Test internal server error");
  next(error);
});

app.use("/api/tasks", taskRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

