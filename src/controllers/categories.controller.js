import mongoose from 'mongoose';
import Category from '../models/Category.model.js';

export async function getCategories(_req, res) {
  res.json({ categories: await Category.find().sort({ name: 1 }) });
}
export async function createCategory(req, res) {
  if (!String(req.body.name || '').trim()) return res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
  try {
    const category = await Category.create({ name: req.body.name.trim() });
    res.status(201).json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'La categoría ya existe.' });
    throw error;
  }
}
export async function updateCategory(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de categoría inválido.' });
  const category = await Category.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ message: 'Categoría no encontrada.' });
  res.json({ category });
}
export async function deleteCategory(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de categoría inválido.' });
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: 'Categoría no encontrada.' });
  res.json({ message: 'Categoría eliminada.' });
}
