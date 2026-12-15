import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./Modal/userSchema.js";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database Connected Successfully");
    console.log("Database Name:", mongoose.connection.name);
  } catch (error) {
    console.log("Database Connection Failed", error);
    process.exit(1);
  }
};

// POST API
app.post("/users", async (req, res) => {
  try {
    const newUser = await User.create(req.body);

    console.log("Inserted User:", newUser);

    res.status(201).json({
      message: "User Added Successfully",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error Adding User",
      error: error.message,
    });
  }
});

// GET API - Pagination
app.get("/users", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    if (page < 1 || limit < 1) {
      return res.status(400).json({
        message: "Page and limit must be greater than 0",
      });
    }

    const skip = (page - 1) * limit;
    const users = await User.find()
      .skip(skip)
      .limit(limit);

    const totalStudents = await User.countDocuments();

    res.status(200).json({
      success: true,
      page,
      limit,
      totalStudents,
      totalPages: Math.ceil(totalStudents / limit),
      data: users,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Start Server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
