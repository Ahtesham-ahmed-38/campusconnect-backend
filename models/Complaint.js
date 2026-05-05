const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  category: { type: String, required: true },
  department: { type: String, default: 'Not specified' },
  body: { type: String, required: true },
  refCode: { type: String, required: true, unique: true },
  status: { type: String, enum: ['pending','under_review','resolved'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);