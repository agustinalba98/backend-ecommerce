import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/user.model.js';

const publicUser = (user) => ({
  id: user._id.toString(), name: user.name, email: user.email, role: user.role,
  avatar: user.avatar, birthDate: user.birthDate, province: user.province,
});

export async function register(req, res) {
  const { name, email, password, birthDate, province } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Nombre, email y contraseña son obligatorios.' });
  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'Ya existe una cuenta con ese email.' });
  const user = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 10), birthDate, province, role: 'client' });
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) {
    return res.status(401).json({ message: 'Email o contraseña incorrectos.' });
  }
  const token = jwt.sign({ id: user._id.toString(), email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: publicUser(user) });
}

export async function getUsers(_req, res) {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users: users.map(publicUser) });
}

export async function getUserById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de usuario inválido.' });
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) return res.status(403).json({ message: 'No tenés permiso para ver este usuario.' });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });
  res.json({ user: publicUser(user) });
}

export async function updateUser(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de usuario inválido.' });
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) return res.status(403).json({ message: 'No tenés permiso para modificar este usuario.' });
  const allowed = ['name', 'email', 'birthDate', 'province'];
  const updates = Object.fromEntries(allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
  if (req.file?.path) updates.avatar = req.file.path;
  if (updates.email) updates.email = String(updates.email).trim().toLowerCase();
  if (req.user.role === 'admin' && ['admin', 'client'].includes(req.body.role)) updates.role = req.body.role;
  if (req.body.password) updates.password = await bcrypt.hash(req.body.password, 10);
  try {
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Ese email ya está registrado.' });
    throw error;
  }
}

export async function deleteUser(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de usuario inválido.' });
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Usuario no encontrado.' });
  res.json({ message: 'Usuario eliminado.' });
}
