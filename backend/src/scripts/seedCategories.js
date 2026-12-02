
import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "../models/Category.js";
import process from "node:process";
dotenv.config();

// Categories for Crave District
const categories = [
  { name: "Food", slug: "food" },
  { name: "Drinks", slug: "drinks" },
  { name: "Desserts", slug: "desserts" }
];

// Insert categories into MongoDB
const seedCategories = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");

    for (const category of categories) {
      // Insert only if this category doesn't exist
      await Category.updateOne(
        { slug: category.slug },
        { $setOnInsert: category },// klo l object
        { upsert: true } 
      );
    }

    console.log("Categories saved successfully!");

  } catch (error) {
    console.error("Error:", error.message);

  } finally {
    // Close database connection
    await mongoose.disconnect();
  }
};

seedCategories();
