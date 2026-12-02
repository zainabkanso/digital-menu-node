
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { randomUUID } from "node:crypto";

// ========== UPLOADS FOLDER ==========
const uploadDir = path.join(process.cwd(), "uploads");

// Create uploads folder if it does not exist
fs.mkdirSync(uploadDir, { recursive: true });

// ========== ALLOWED IMAGE TYPES ==========
const allowedTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

// ========== STORAGE CONFIGURATION ==========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => { 
    //req	الـ HTTP Request اللي وصل من الـ Frontend
    // file	الملف اللي المستخدم اختاره، مثل burger.png
    //cb	Callback Function منستعملها لنخبر Multer بالنتيجة
    // Give each uploaded image a unique filename
    const extension = allowedTypes.get(file.mimetype);
    const filename = `${randomUUID()}${extension}`;

    cb(null, filename); //3m elo m fi error sayvha bl file name l eltlk yah
  },
});

// ========== FILE TYPE VALIDATION ==========
const fileFilter = (req, file, cb) => {
  if (!allowedTypes.has(file.mimetype)) {
    return cb(
      new Error("Only JPG, PNG, or WEBP images are allowed.")
    );
  }

  cb(null, true);
};

// ========== MULTER MIDDLEWARE ==========
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Maximum 5 MB
  },
});

export default upload;
