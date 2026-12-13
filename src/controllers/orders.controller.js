import mongoose from 'mongoose';
import Order from '../models/Order.model.js';
import Product from '../models/product.model.js';

export async function getOrders(req, res) {
  const filter = req.user.role === 'admin' ? {} : { userId: req.user.id };
  res.json({ orders: await Order.find(filter).populate('items.productId').sort({ createdAt: -1 }) });
}

export async function createOrder(req, res) {
  if (!Array.isArray(req.body.items) || req.body.items.length === 0) return res.status(400).json({ message: 'La orden debe incluir productos.' });
  const requested = req.body.items.map((item) => ({ id: item.productId || item.id, quantity: Number(item.quantity) }));
  if (requested.some((item) => !mongoose.isValidObjectId(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    return res.status(400).json({ message: 'Los productos o cantidades de la orden no son válidos.' });
  }
  const products = await Product.find({ _id: { $in: requested.map((item) => item.id) } });
  const byId = new Map(products.map((product) => [product._id.toString(), product]));
  const items = [];
  for (const item of requested) {
    const product = byId.get(item.id);
    if (!product) return res.status(404).json({ message: 'Uno de los productos ya no existe.' });
    if (product.stock < item.quantity) return res.status(409).json({ message: `Stock insuficiente para ${product.name}.` });
    items.push({ productId: product._id, quantity: item.quantity, price: product.price });
  }
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = await Order.create({ items, total, userId: req.user.id });
  res.status(201).json({ order });
}
