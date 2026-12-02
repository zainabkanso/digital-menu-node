
import express from "express";
import Category from "../models/Category.js";

// Create Express Router
const router = express.Router();

// ========== GET ALL CATEGORIES ==========

router.get("/", async (req, res) => {
  try {
    // Get all categories from MongoDB
    const categories = await Category.find();

    // Send categories to frontend as JSON
    res.status(200).json(categories);

  } catch (error) {
    console.error("Error fetching categories:", error.message);

    res.status(500).json({
      message: "Failed to fetch categories"
    });
  }
});

export default router;
