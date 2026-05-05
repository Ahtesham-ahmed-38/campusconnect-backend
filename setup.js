const fs = require('fs');

// Create folders
['config','models','routes','middleware'].forEach(f => {
  if(!fs.existsSync(f)) fs.mkdirSync(f);
  console.log('✅ Folder created: ' + f);
});

// config/db.js
fs.writeFileSync('config/db.js', [
  "const mongoose = require('mongoose');",
  "",
  "const connectDB = async () => {",
  "  try {",
  "    const conn = await mongoose.connect(process.env.MONGO_URI);",
  "    console.log('✅ MongoDB Connected: ' + conn.connection.host);",
  "  } catch (error) {",
  "    console.error('❌ Database Error: ' + error.message);",
  "    process.exit(1);",
  "  }",
  "};",
  "",
  "module.exports = connectDB;"
].join('\n'));
console.log('✅ config/db.js created');

// models/User.js
fs.writeFileSync('models/User.js', [
  "const mongoose = require('mongoose');",
  "const bcrypt = require('bcryptjs');",
  "",
  "const userSchema = new mongoose.Schema({",
  "  name:       { type: String, required: true, trim: true },",
  "  email:      { type: String, required: true, unique: true, lowercase: true },",
  "  password:   { type: String, required: true, minlength: 6 },",
  "  role:       { type: String, enum: ['admin','teacher','student'], required: true },",
  "  section:    { type: String, default: null },",
  "  department: { type: String, default: null },",
  "  fcmToken:   { type: String, default: null }",
  "}, { timestamps: true });",
  "",
  "userSchema.pre('save', async function(next) {",
  "  if (!this.isModified('password')) return next();",
  "  const salt = await bcrypt.genSalt(10);",
  "  this.password = await bcrypt.hash(this.password, salt);",
  "  return next();",
  "});",
  "",
  "userSchema.methods.matchPassword = async function(enteredPassword) {",
  "  return await bcrypt.compare(enteredPassword, this.password);",
  "};",
  "",
  "module.exports = mongoose.model('User', userSchema);"
].join('\n'));
console.log('✅ models/User.js created');

// routes/auth.js
fs.writeFileSync('routes/auth.js', [
  "const express = require('express');",
  "const router  = express.Router();",
  "const jwt     = require('jsonwebtoken');",
  "const User    = require('../models/User');",
  "",
  "const generateToken = (id, role) => {",
  "  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });",
  "};",
  "",
  "router.post('/register', async (req, res) => {",
  "  try {",
  "    const { name, email, password, role, section, department } = req.body;",
  "    const userExists = await User.findOne({ email });",
  "    if (userExists) return res.status(400).json({ message: 'User already exists' });",
  "    const user = await User.create({ name, email, password, role, section, department });",
  "    res.status(201).json({",
  "      message: 'User created successfully',",
  "      user: { id: user._id, name: user.name, email: user.email, role: user.role },",
  "      token: generateToken(user._id, user.role)",
  "    });",
  "  } catch (error) {",
  "    res.status(500).json({ message: error.message });",
  "  }",
  "});",
  "",
  "router.post('/login', async (req, res) => {",
  "  try {",
  "    const { email, password } = req.body;",
  "    const user = await User.findOne({ email });",
  "    if (!user) return res.status(401).json({ message: 'Invalid email or password' });",
  "    const isMatch = await user.matchPassword(password);",
  "    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });",
  "    res.json({",
  "      message: 'Login successful',",
  "      user: { id: user._id, name: user.name, email: user.email, role: user.role,",
  "              section: user.section, department: user.department },",
  "      token: generateToken(user._id, user.role)",
  "    });",
  "  } catch (error) {",
  "    res.status(500).json({ message: error.message });",
  "  }",
  "});",
  "",
  "module.exports = router;"
].join('\n'));
console.log('✅ routes/auth.js created');

// middleware/auth.js
fs.writeFileSync('middleware/auth.js', [
  "const jwt = require('jsonwebtoken');",
  "const User = require('../models/User');",
  "",
  "const protect = async (req, res, next) => {",
  "  try {",
  "    const token = req.headers.authorization?.split(' ')[1];",
  "    if (!token) return res.status(401).json({ message: 'No token, access denied' });",
  "    const decoded = jwt.verify(token, process.env.JWT_SECRET);",
  "    req.user = await User.findById(decoded.id).select('-password');",
  "    next();",
  "  } catch (error) {",
  "    res.status(401).json({ message: 'Token is not valid' });",
  "  }",
  "};",
  "",
  "const allowOnly = (...roles) => (req, res, next) => {",
  "  if (!roles.includes(req.user.role))",
  "    return res.status(403).json({ message: 'Access denied' });",
  "  next();",
  "};",
  "",
  "module.exports = { protect, allowOnly };"
].join('\n'));
console.log('✅ middleware/auth.js created');

// server.js
fs.writeFileSync('server.js', [
  "require('dotenv').config();",
  "const express    = require('express');",
  "const cors       = require('cors');",
  "const connectDB  = require('./config/db');",
  "const authRoutes = require('./routes/auth');",
  "",
  "const app = express();",
  "connectDB();",
  "app.use(express.json());",
  "app.use(cors());",
  "app.use('/api/auth', authRoutes);",
  "",
  "app.get('/', (req, res) => {",
  "  res.json({ message: 'CampusConnect server is running!' });",
  "});",
  "",
  "const PORT = process.env.PORT || 5000;",
  "app.listen(PORT, () => {",
  "  console.log('✅ Server started on http://localhost:' + PORT);",
  "});"
].join('\n'));
console.log('✅ server.js created');

console.log('');
console.log('🎉 All files created successfully!');
console.log('👉 Now create your .env file manually');