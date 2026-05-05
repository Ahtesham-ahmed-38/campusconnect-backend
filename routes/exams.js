const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const { protect, allowOnly } = require('../middleware/auth');

// GET all exams - all users
router.get('/', protect, async (req, res) => {
  try {
    const exams = await Exam.find().sort({ date: 1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create exam - admin only
router.post('/', protect, allowOnly('admin'), async (req, res) => {
  try {
    const { title, date, time, venue, type, description } = req.body;
    const exam = await Exam.create({
      title, date, time, venue, type, description,
      createdBy: req.user['_id']
    });
    res.status(201).json({ message: 'Exam/Event created', exam });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update exam - admin only
router.put('/:id', protect, allowOnly('admin'), async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json({ message: 'Exam updated', exam });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE exam - admin only
router.delete('/:id', protect, allowOnly('admin'), async (req, res) => {
  try {
    await Exam.findByIdAndDelete(req.params.id);
    res.json({ message: 'Exam deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;