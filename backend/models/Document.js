const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    startupId: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Business Documents',
        'Financial Documents',
        'Legal Documents',
        'Team Documents',
        'Technical Documents',
        'Market Research',
      ],
    },
    files: [
      {
        originalName: { type: String, required: true },
        filename: { type: String, required: true },
        path: { type: String, required: true },
        size: { type: Number, required: true },
        mimeType: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true, // 👈 auto handles createdAt & updatedAt
  }
);

module.exports = mongoose.model('Document', documentSchema);
