const mongoose = require("mongoose");
const Task = require("../models/Task");

// CREATE one or multiple tasks
const createTask = async (req, res, next) => {
  try {
    // Create multiple tasks using one POST request
    if (Array.isArray(req.body)) {
      if (req.body.length === 0) {
        return res.status(400).json({
          message: "At least one task is required."
        });
      }

      const tasks = await Task.insertMany(req.body);

      return res.status(201).json({
        message: "Tasks created successfully",
        count: tasks.length,
        tasks
      });
    }

    // Create a single task
    const { title, description, isCompleted, dueDate } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required."
      });
    }

    const task = await Task.create({
      title,
      description,
      isCompleted,
      dueDate
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// GET all tasks with completed filter
const getTasks = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.isCompleted !== undefined) {
      if (
        req.query.isCompleted !== "true" &&
        req.query.isCompleted !== "false"
      ) {
        return res.status(400).json({
          message: "Invalid isCompleted filter. Use true or false."
        });
      }

      filter.isCompleted = req.query.isCompleted === "true";
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// GET one task by ID
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.status(200).json({
      task
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE an existing task
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "isCompleted",
      "dueDate"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update."
      });
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        message: "Task title cannot be empty."
      });
    }

    const task = await Task.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.status(200).json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// DELETE a task
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// Export all controller functions
module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};

