const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const { protect, allowOnly } = require('../middleware/auth');

// GET all assignments for a section - all users
router.get('/:section', protect, async (req, res) => {
  try {
    const assignments = await Assignment.find({ section: req.params.section }).sort({ dueDate: 1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create assignment - teacher only
router.post('/', protect, allowOnly('teacher','admin'), async (req, res) => {
  try {
    const { title, subject, description, section, dueDate } = req.body;
    const assignment = await Assignment.create({
      title, subject, description, section, dueDate,
      createdBy: req.user['_id'],
      teacherName: req.user.name
    });
    res.status(201).json({ message: 'Assignment created', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST submit assignment - student only
router.post('/:id/submit', protect, allowOnly('student'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    const alreadySubmitted = assignment.submissions.find(
      s => s.student.toString() === req.user['_id'].toString()
    );
    if (alreadySubmitted) return res.status(400).json({ message: 'Already submitted' });
    assignment.submissions.push({
      student: req.user['_id'],
      studentName: req.user.name,
      note: req.body.note || null
    });
    await assignment.save();
    res.json({ message: 'Assignment submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET submissions for an assignment - teacher only
router.get('/:id/submissions', protect, allowOnly('teacher','admin'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json({
      title: assignment.title,
      totalSubmissions: assignment.submissions.length,
      submissions: assignment.submissions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;