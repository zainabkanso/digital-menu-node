
import express from "express";
import MenuItem from "../models/MenuItem.js";
import Category from "../models/Category.js";
import process from "node:process";
import upload from "../middleware/upload.js"; //(multer)
import { unlink } from "node:fs/promises"; //(multer)
import mongoose from "mongoose";
import path from "node:path";

// Create Express Router
const router = express.Router();

// ========== GET ALL MENU ITEMS ==========
// Also supports filtering by category and searching by name

router.get("/", async (req, res) => {
  try {

    // Get category and search values from URL
    const { category, search } = req.query;

    // Validate query parameters
    if (
      (category !== undefined && typeof category !== "string") ||
      (search !== undefined && typeof search !== "string")
    ) {
      return res.status(400).json({
        message: "Invalid category or search parameter"
      });
    }

    // Empty filter means get all products
    const filter = {}; // jye 3ibara aan objects kl object ilo id ,name ,slug 

    // ========== FILTER BY CATEGORY ==========
    if (category && category.trim()) {

      // Find category in MongoDB using its slug
      const foundCategory = await Category.findOne({ 
        //hon mnftsh bl Category db aala l slug l hye  l catergory l akhdta mn l url
        slug: category.trim().toLowerCase()
      });  

      // Return empty list if category doesn't exist
      if (!foundCategory) {
        return res.status(200).json([]);
      }

      // Get items belonging to this category
      filter.category = foundCategory._id; //l2no l filter object hatet l id ysir l id ll category l ysir ashal le2i l items 
    }

    // ========== SEARCH BY PRODUCT NAME ==========
    if (search && search.trim()) {

      // Escape special regex characters
      const searchText = search.trim().slice(0, 100);
      const escapedSearch = searchText.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.name = {
        $regex: escapedSearch,
        $options: "i"
      };
    }

    // ========== GET PRODUCTS FROM MONGODB ==========
    const items = await MenuItem.find(filter)
      .populate("category", "name slug") //yaani jble kl she aan l category w kl she teb3 aana (id,name, ..)
      .sort({ createdAt: -1 });

    // Send products as JSON
    res.status(200).json(items);

  } catch (error) {

    console.error("Error fetching menu items:", error.message);

    res.status(500).json({
      message: "Failed to fetch menu items"
    });
  }
});



 // ========== ADD NEW MENU ITEM (POST) ==========

// Remove uploaded image if adding the product fails
const removeUploadedFile = async (file) => {
  if (file) {
    await unlink(file.path).catch(() => {});
  }
};

// ========== IMAGE UPLOAD MIDDLEWARE ==========
const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      return res.status(
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400
      ).json({
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Image must be 5 MB or less."
            : error.message,
      });
    }

    next();
  });
};

// ========== ADD PRODUCT ROUTE ==========
router.post(
  "/",

  // Allow adding products during local development only
  (req, res, next) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({
        message: "Adding products is disabled",
      });
    }

    next();
  },

  uploadImage,

  async (req, res) => {
    try {
      // ========== GET PRODUCT DATA ==========
      const { name, description, price, categorySlug } = req.body || {};

      // Convert price from String to Number
      const productPrice =
        typeof price === "number" ||
        (typeof price === "string" && price.trim() !== "")
          ? Number(price)
          : NaN;

      // ========== VALIDATE PRODUCT DATA ==========
      if (
        typeof name !== "string" ||
        !name.trim() ||
        !Number.isFinite(productPrice) ||
        productPrice < 0 ||
        typeof categorySlug !== "string" ||
        !categorySlug.trim() ||
        (description !== undefined &&
          typeof description !== "string")
      ) {
        await removeUploadedFile(req.file);

        return res.status(400).json({
          message: "Please enter valid product information",
        });
      }

      // ========== FIND CATEGORY ==========
      const category = await Category.findOne({
        slug: categorySlug.trim().toLowerCase(),
      });

      if (!category) {
        await removeUploadedFile(req.file);

        return res.status(404).json({
          message: "Category not found",
        });
      }

      // ========== IMAGE PATH ==========
      const imagePath = req.file
        ? `/uploads/${req.file.filename}`
        : "";

      // ========== CREATE PRODUCT ==========
      const newItem = await MenuItem.create({
        name: name.trim(),
        description: description?.trim() || "",
        price: productPrice,
        category: category._id,
        image: imagePath,
        available: true,
      });

      await newItem.populate("category", "name slug");

      // ========== SUCCESS RESPONSE ==========
      res.status(201).json({
        message: "Product added successfully!",
        item: newItem,
      });

    } catch (error) {
      await removeUploadedFile(req.file);

      console.error("Error adding product:", error);

      res.status(500).json({
        message: "Failed to add product",
      });
    }
  }
);

 // ========== UPDATE MENU ITEM (PUT) ==========
router.put(
  "/:id",

  // Allow updating products during local development only
  (req, res, next) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({
        message: "Updating products is disabled",
      });
    }

    next();
  },

  // Receive a new image if selected
  uploadImage,

  async (req, res) => {
    try {
      // ========== VALIDATE PRODUCT ID ==========
      if (!mongoose.isValidObjectId(req.params.id)) {
        await removeUploadedFile(req.file);

        return res.status(400).json({
          message: "Invalid product ID",
        });
      }

      // ========== GET UPDATED DATA ==========
      const { name, description, price, categorySlug } =
        req.body || {};

      const productPrice =
        typeof price === "number" ||
        (typeof price === "string" && price.trim() !== "")
          ? Number(price)
          : NaN;

      // ========== VALIDATE PRODUCT DATA ==========
      if (
        typeof name !== "string" ||
        !name.trim() ||
        !Number.isFinite(productPrice) ||
        productPrice < 0 ||
        typeof categorySlug !== "string" ||
        !categorySlug.trim() ||
        (description !== undefined &&
          typeof description !== "string")
      ) {
        await removeUploadedFile(req.file);

        return res.status(400).json({
          message: "Please enter valid product information",
        });
      }

      // ========== FIND PRODUCT ==========
      const product = await MenuItem.findById(req.params.id);

      if (!product) {
        await removeUploadedFile(req.file);

        return res.status(404).json({
          message: "Product not found",
        });
      }

      // ========== FIND CATEGORY ==========
      const category = await Category.findOne({
        slug: categorySlug.trim().toLowerCase(),
      });

      if (!category) {
        await removeUploadedFile(req.file);

        return res.status(404).json({
          message: "Category not found",
        });
      }

      // Save old image path before updating
      const oldImage = product.image;

      // ========== UPDATE PRODUCT FIELDS ==========
      product.name = name.trim();
      product.description = description?.trim() || "";
      product.price = productPrice;
      product.category = category._id;

      // Replace image only if a new image was uploaded
      if (req.file) {
        product.image = `/uploads/${req.file.filename}`;
      }

      // ========== SAVE CHANGES TO MONGODB ==========
      await product.save();

      // ========== DELETE PREVIOUS IMAGE ==========
      // Delete old local upload only after database save succeeds
      if (req.file && oldImage?.startsWith("/uploads/")) {
        const oldFilename = path.basename(oldImage);

        if (oldImage === `/uploads/${oldFilename}`) {
          await unlink(
            path.join(process.cwd(), "uploads", oldFilename)
          ).catch((error) => {
            console.warn(
              "Could not delete old image:",
              error.message
            );
          });
        }
      }

      // ========== SUCCESS RESPONSE ==========
      res.status(200).json({
        message: "Product updated successfully!",
        item: product,
      });

    } catch (error) {
      // Remove newly uploaded file when saving fails
      await removeUploadedFile(req.file);

      console.error("Error updating product:", error);

      res.status(500).json({
        message: "Failed to update product",
      });
    }
  }
);


// ========== DELETE MENU ITEM (DELETE) ==========
router.delete("/:id", async (req, res) => {
  try {
    // Allow deleting products during local development only
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({
        message: "Deleting products is disabled",
      });
    }

    // ========== VALIDATE PRODUCT ID ==========
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    // ========== DELETE PRODUCT FROM MONGODB ==========
    const deletedItem = await MenuItem.findByIdAndDelete(
      req.params.id
    );

    if (!deletedItem) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // ========== DELETE UPLOADED IMAGE ==========
    // Delete the product's local image if one exists
    if (deletedItem.image?.startsWith("/uploads/")) {
      const filename = path.basename(deletedItem.image);

      // Only delete files directly inside uploads
      if (deletedItem.image === `/uploads/${filename}`) {
        const imagePath = path.join(
          process.cwd(),
          "uploads",
          filename
        );

        await unlink(imagePath).catch((error) => {
          console.warn(
            "Could not delete product image:",
            error.message
          );
        });
      }
    }

    // ========== SUCCESS RESPONSE ==========
    res.status(200).json({
      message: "Product deleted successfully!",
    });

  } catch (error) {
    console.error("Error deleting product:", error);

    res.status(500).json({
      message: "Failed to delete product",
    });
  }
});


 // ========== UPDATE PRODUCT AVAILABILITY ==========
router.patch("/:id/availability", async (req, res) => {
  try {
    // Allow changes during local development only
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({
        message: "Updating availability is disabled",
      });
    }

    // ========== VALIDATE PRODUCT ID ==========
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    // ========== GET AVAILABILITY ==========
    const { available } = req.body || {};

    if (typeof available !== "boolean") {
      return res.status(400).json({
        message: "Availability must be true or false",
      });
    }

    // ========== UPDATE PRODUCT IN MONGODB ==========
    const updatedItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: { available } },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Availability updated successfully!",
      item: updatedItem,
    });

  } catch (error) {
    console.error("Error updating availability:", error);

    res.status(500).json({
      message: "Failed to update availability",
    });
  }
});



export default router;
