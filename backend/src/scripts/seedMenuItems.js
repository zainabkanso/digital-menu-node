
import mongoose from "mongoose";
import dotenv from "dotenv";
import process from "node:process";

import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";

// Load environment variables
dotenv.config();

// Sample products for Crave District
const menuItems = [
  {
    name: "Classic Burger",
    description: "Beef burger with cheese and vegetables",
    price: 8.99,
    categorySlug: "food"
  },
  {
    name: "Chicken Burger",
    description: "Grilled chicken burger with special sauce",
    price: 7.50,
    categorySlug: "food"
  },
  {
    name: "Iced Coffee",
    description: "Cold coffee with milk and ice",
    price: 3.50,
    categorySlug: "drinks"
  },
  {
    name: "Chocolate Cake",
    description: "Delicious chocolate cake",
    price: 5.00,
    categorySlug: "desserts"
  }
];

// Insert menu items into MongoDB
const seedMenuItems = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");

    // Loop through the products
    for (const item of menuItems) {

      // Find the matching category
      const category = await Category.findOne({
        slug: item.categorySlug
      });

      if (!category) {
        throw new Error(
          `Category ${item.categorySlug} not found`
        );
      }

      // Insert only if product doesn't exist
      await MenuItem.updateOne(
        { name: item.name },
        {
          $setOnInsert: {
            name: item.name,
            description: item.description,
            price: item.price,
            category: category._id,
            image: "",
            available: true
          }
        },
        { upsert: true } // iza ma l2ah by3ml insert 
      );
    }

    console.log("Menu items saved successfully!");

  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedMenuItems();
