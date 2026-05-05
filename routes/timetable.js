const express = require('express');
const router = express.Router();
const Timetable = require('../models/Timetable');
const { protect, allowOnly } = require('../middleware/auth');

router.get('/:section', protect, async (req, res) => {
  try {
    const timetable = await Timetable.findOne({ section: req.params.section });
    if (!timetable) return res.status(404).json({ message: 'Timetable not found' });
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, allowOnly('admin'), async (req, res) => {
  try {
    const { section, slots } = req.body;
    const existing = await Timetable.findOne({ section });
    if (existing) return res.status(400).json({ message: 'Timetable already exists' });
    const timetable = await Timetable.create({ section, slots, updatedBy: req.user['_id'] });
    res.status(201).json({ message: 'Timetable created', timetable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:section', protect, allowOnly('admin'), async (req, res) => {
  try {
    const timetable = await Timetable.findOneAndUpdate(
      { section: req.params.section },
      { slots: req.body.slots, updatedBy: req.user['_id'] },
      { new: true }
    );
    if (!timetable) return res.status(404).json({ message: 'Timetable not found' });
    res.json({ message: 'Timetable updated', timetable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;