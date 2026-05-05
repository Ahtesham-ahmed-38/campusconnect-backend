require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');
const announcementRoutes = require('./routes/announcements');
const assignmentRoutes = require('./routes/assignments');
const chatRoutes = require('./routes/chat');
const examRoutes = require('./routes/exams');
const complaintRoutes = require('./routes/complaints');

const app = express();
connectDB();
app.use(express.json());
app.use(cors());
app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/complaints', complaintRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'CampusConnect server is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('✅ Server started on http://localhost:' + PORT);
});