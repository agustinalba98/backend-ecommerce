import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'client'], default: 'client' },
  avatar: { type: String, default: '' },
  birthDate: { type: Date },
  province: { type: String, trim: true },
}, { timestamps: true, toJSON: { transform: (_doc, ret) => { delete ret.password; return ret; } } });

export default mongoose.model('User', userSchema);
