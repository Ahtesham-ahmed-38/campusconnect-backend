const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// GET last 50 messages for a section
router.get('/:section', protect, async (req, res) => {
  try {
    const messages = await Message.find({ section: req.params.section })
      .sort({ createdAt: -1 }).limit(50);
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST send a message
router.post('/:section', protect, async (req, res) => {
  try {
    const message = await Message.create({
      section: req.params.section,
      sender: req.user['_id'],
      senderName: req.user.name,
      senderRole: req.user.role,
      message: req.body.message
    });
    res.status(201).json({ message: 'Message sent', data: message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;