const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { protect, allowOnly } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, allowOnly('admin'), async (req, res) => {
  try {
    const { title, body, priority, targetAudience } = req.body;
    const announcement = await Announcement.create({
      title, body, priority, targetAudience, postedBy: req.user['_id']
    });
    res.status(201).json({ message: 'Announcement posted', announcement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, allowOnly('admin'), async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;