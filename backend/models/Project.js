const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  projectName: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
  },
  fundingGoal: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  expectedReturn: {
    type: Number,
    default: null,
  },
  equityOffered: {
    type: Number,
    default: null,
  },
  minimumInvestment: {
    type: Number,
    default: null,
  },
  startupId: {
    type: String,
    required: true,
  },
  media: [{
    originalName: String,
    path: String,
    filename: String,
    size: Number,
    mimeType: String,
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Project', projectSchema);