const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['admin','teacher','student'], required: true },
  section: { type: String, default: null },
  department: { type: String, default: null },
  fcmToken: { type: String, default: null }
},{ timestamps: true });

userSchema.pre('save', async function(){
  if(!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function(p){
  return await bcrypt['compare'](p, this.password);
};

module.exports = mongoose.model('User', userSchema);