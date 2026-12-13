import mongoose from 'mongoose';
import Product from '../models/product.model.js';

export async function getProducts(_req, res) {
  res.json({ products: await Product.find().sort({ createdAt: -1 }) });
}
export async function getProductById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de producto inválido.' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado.' });
  res.json({ product });
}
export async function createProduct(req, res) {
  const product = await Product.create({ ...req.body, image: req.file?.path || req.body.image });
  res.status(201).json({ product });
}
export async function updateProduct(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de producto inválido.' });
  const updates = { ...req.body };
  if (req.file?.path) updates.image = req.file.path;
  const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Producto no encontrado.' });
  res.json({ product });
}
export async function deleteProduct(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID de producto inválido.' });
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado.' });
  res.json({ message: 'Producto eliminado.' });
}
