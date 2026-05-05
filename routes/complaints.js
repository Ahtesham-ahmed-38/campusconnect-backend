const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const { protect, allowOnly } = require('../middleware/auth');

// Generate random reference code
const generateRef = () => {
  return 'CP-' + Math.random().toString(36).substr(2,6).toUpperCase();
};

// POST submit complaint - any logged in user
// IMPORTANT: we never save the student identity
router.post('/', protect, async (req, res) => {
  try {
    const { category, department, body } = req.body;
    const complaint = await Complaint.create({
      category,
      department: department || 'Not specified',
      body,
      refCode: generateRef()
    });
    res.status(201).json({
      message: 'Complaint submitted anonymously',
      refCode: complaint.refCode
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all complaints - admin only
// Admin sees complaint content but NOT who submitted it
router.get('/', protect, allowOnly('admin'), async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET complaint by refCode - student tracks their own complaint
router.get('/track/:refCode', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ refCode: req.params.refCode });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({
      refCode: complaint.refCode,
      category: complaint.category,
      status: complaint.status,
      createdAt: complaint.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update complaint status - admin only
router.put('/:id', protect, allowOnly('admin'), async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Status updated', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;