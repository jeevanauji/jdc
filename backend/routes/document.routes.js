const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Document = require("../models/Document.js");

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/documents";
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|xls|xlsx|ppt|pptx|txt|jpg|jpeg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  
  if (extname) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Allowed: PDF, DOC, XLS, PPT, TXT, Images"));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter,
});

// Upload documents
router.post("/upload", upload.array("files", 20), async (req, res) => {
  console.log("=== Document Upload Request ===");
  console.log("Body:", req.body);
  console.log("Files:", req.files);

  try {
    const { startupId, category } = req.body;

    if (!startupId || !category) {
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
        message: "startupId and category are required",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded",
      });
    }

    // Map uploaded files
    const fileData = req.files.map((file) => ({
      originalName: file.originalname,
      filename: file.filename,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype,
      uploadedAt: new Date(),
    }));

    // Find existing document or create new one
    let document = await Document.findOne({ startupId, category });

    if (document) {
      // Add new files to existing document
      document.files.push(...fileData);
      await document.save();
    } else {
      // Create new document
      document = await Document.create({
        startupId,
        category,
        files: fileData,
      });
    }

    res.status(201).json({
      success: true,
      message: "Documents uploaded successfully",
      document,
      uploadedCount: req.files.length,
    });
  } catch (err) {
    console.error("Upload error:", err);

    // Clean up files on error
    if (req.files) {
      req.files.forEach((file) => {
        fs.unlink(file.path, (unlinkErr) => {
          if (unlinkErr) console.error("Failed to delete file:", unlinkErr);
        });
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Server error during document upload",
    });
  }
});

// Get all documents for a startup
router.get("/:startupId", async (req, res) => {
  try {
    const documents = await Document.find({ startupId: req.params.startupId })
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      documents,
    });
  } catch (err) {
    console.error("Error fetching documents:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch documents",
      error: err.message,
    });
  }
});

// Delete a specific file
router.delete("/:documentId/file/:fileId", async (req, res) => {
  try {
    const { documentId, fileId } = req.params;

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const fileIndex = document.files.findIndex(
      (f) => f._id.toString() === fileId
    );

    if (fileIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const file = document.files[fileIndex];

    // Delete file from filesystem
    fs.unlink(file.path, (err) => {
      if (err) console.error("Failed to delete file:", err);
    });

    // Remove from database
    document.files.splice(fileIndex, 1);
    await document.save();

    res.json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to delete file",
      error: err.message,
    });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum 10MB per file.",
      });
    }
    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Too many files. Maximum 20 files at once.",
      });
    }
  }

  res.status(400).json({
    success: false,
    message: error.message || "Upload failed",
  });
});

module.exports = router;