
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import process from "node:process";
import mongoose from "mongoose"; // Connect Node.js to MongoDB
import categoryRoutes from "./routes/categoryRoutes.js";
import menuItemRoutes from "./routes/menuItemRoutes.js";
import path from "node:path";
// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Server port
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
}));

//CORS middleware allows our React frontend to access responses from the Express
//backend across different origins. express.json() middleware parses JSON request bodies
//  so the backend can access product data through req.body.

app.use(express.json());

// ========== SERVE UPLOADED IMAGES ==========
// Allow the frontend to access saved product images
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// ========== CATEGORY ROUTES ==========
// All category endpoints begin with /api/categories
app.use("/api/categories", categoryRoutes);

// ========== MENU ITEMS ROUTES ==========
// Get all items, filter by category, search by name
app.use("/api/items", menuItemRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Crave District Backend is running!"
  });
});
//When the browser requests /path using GET, run this function and send JSON back.

// ========== CONNECT TO MONGODB ==========

// Start the server
const startServer = async () => {
  try {

    // Check if MongoDB connection string exists in .env
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    // Connect Node.js to MongoDB using Mongoose
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully!");

    // Start the server
    app.listen(PORT, "127.0.0.1", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.error("Server:", address);
        console.error("Error:", server.error?.message || server.type);
        console.error("Cause:", server.error?.cause?.message || "Not available");
      }
    }

    process.exit(1);
  }
};

// Call the function to connect MongoDB and start Express
startServer();
