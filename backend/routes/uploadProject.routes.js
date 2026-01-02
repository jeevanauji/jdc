const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Project = require("../models/Project.js");

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/uploaded-projects";
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

// File filter for allowed types
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|mp4|mov|avi/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images, videos, and PDFs allowed."));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter,
});

// Main upload endpoint
router.post("/", upload.array("media", 10), async (req, res) => {
  console.log("=== Request Body ===");
  console.log(req.body);
  console.log("=== Uploaded Files ===");
  console.log(req.files);

  try {
    const {
      projectName,
      category,
      fundingGoal,
      description,
      expectedReturn,
      equityOffered,
      minimumInvestment,
      startupId,
    } = req.body;

    // Validate required fields
    if (!projectName || !fundingGoal || !startupId || !category || !description) {
      // Clean up uploaded files if validation fails
      if (req.files) {
        req.files.forEach((file) => {
          fs.unlink(file.path, (err) => {
            if (err) console.error("Failed to delete file:", err);
          });
        });
      }

      return res.status(400).json({
        success: false,
        message: "Required fields missing: projectName, fundingGoal, category, description, and startupId are required",
      });
    }

    // Parse numeric values (FormData sends everything as strings)
    const parsedFundingGoal = parseFloat(fundingGoal);
    const parsedExpectedReturn = expectedReturn ? parseFloat(expectedReturn) : null;
    const parsedEquityOffered = equityOffered ? parseFloat(equityOffered) : null;
    const parsedMinimumInvestment = minimumInvestment ? parseFloat(minimumInvestment) : null;

    // Validate numeric values
    if (isNaN(parsedFundingGoal) || parsedFundingGoal <= 0) {
      // Clean up uploaded files
      if (req.files) {
        req.files.forEach((file) => {
          fs.unlink(file.path, (err) => {
            if (err) console.error("Failed to delete file:", err);
          });
        });
      }

      return res.status(400).json({
        success: false,
        message: "Invalid funding goal",
      });
    }

    // Map uploaded files with full details
    const mediaFiles = req.files ? req.files.map((file) => ({
      originalName: file.originalname,
      path: file.path,
      filename: file.filename,
      size: file.size,
      mimeType: file.mimetype,
    })) : [];

    // Create project document in MongoDB
    const project = await Project.create({
      projectName,
      category,
      fundingGoal: parsedFundingGoal,
      description,
      expectedReturn: parsedExpectedReturn,
      equityOffered: parsedEquityOffered,
      minimumInvestment: parsedMinimumInvestment,
      startupId,
      media: mediaFiles,
      status: "pending", // Default status for review
      createdAt: new Date(),
    });

    console.log("=== Project Saved to MongoDB ===");
    console.log(project);

    res.status(201).json({
      success: true,
      message: "Project submitted successfully and saved to database",
      project: {
        id: project._id,
        projectName: project.projectName,
        category: project.category,
        fundingGoal: project.fundingGoal,
        status: project.status,
        mediaCount: mediaFiles.length,
      },
    });
  } catch (err) {
    console.error("=== Upload Error ===");
    console.error(err);
    
    // Clean up uploaded files if database insertion fails
    if (req.files) {
      req.files.forEach((file) => {
        fs.unlink(file.path, (unlinkErr) => {
          if (unlinkErr) console.error("Failed to delete file:", unlinkErr);
        });
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Server error during project upload",
      error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
});

// Error handling middleware for multer errors
router.use((error, req, res, next) => {
  console.error("=== Multer Error ===");
  console.error(error);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File size too large. Maximum 20MB per file allowed.",
      });
    }
    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Too many files. Maximum 10 files allowed.",
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${error.message}`,
    });
  }
  
  res.status(400).json({
    success: false,
    message: error.message || "File upload failed",
  });
});

module.exports = router;