const express = require("express");
const { upload } = require("../middleware/upload.js");

const router = express.Router();

/**
 * POST /api/upload
 * body:
 *  - file
 *  - category
 *  - startupId
 */
router.post(
  "/",
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File upload failed",
      });
    }

    res.json({
      success: true,
      file: {
        name: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        category: req.body.category,
      },
    });
  }
);
module.exports = router;

