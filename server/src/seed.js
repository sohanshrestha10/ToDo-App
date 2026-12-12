require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Task = require("./models/Task");

const tasks = [
  {
    title: "Complete REST API Assignment",
    description: "Finish the API development project",
    isCompleted: false
  },
  {
    title: "Study Java Programming",
    description: "Review Java programming concepts",
    isCompleted: true
  },
  {
    title: "Prepare Project Report",
    description: "Complete the project documentation",
    isCompleted: false
  },
  {
    title: "Practice React Development",
    description: "Work on React components",
    isCompleted: true
  },
  {
    title: "Review Database Concepts",
    description: "Practice MongoDB operations",
    isCompleted: false
  },
  {
    title: "Prepare for Final Examination",
    description: "Review important course topics",
    isCompleted: true
  }
];

const seedTasks = async () => {
  try {
    await connectDB();

    for (const task of tasks) {
      await Task.updateOne(
        { title: task.title },
        { $set: task },
        { upsert: true }
      );
    }

    console.log("Six task records inserted or updated successfully.");
  } catch (error) {
    console.error("Error inserting tasks:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedTasks();

