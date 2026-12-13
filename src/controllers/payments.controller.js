import { MercadoPagoConfig, Preference } from 'mercadopago';
import mongoose from 'mongoose';
import Product from '../models/product.model.js';
import Order from '../models/Order.model.js';

export async function createPreference(req, res) {
  if (!process.env.MP_ACCESS_TOKEN) return res.status(503).json({ message: 'Mercado Pago todavía no está configurado en el servidor.' });
  if (!Array.isArray(req.body.items) || req.body.items.length === 0) return res.status(400).json({ message: 'El carrito está vacío.' });
  const requestItems = req.body.items;
  const validIds = requestItems.map((item) => item.id).filter((id) => mongoose.isValidObjectId(id));
  if (validIds.length !== requestItems.length) return res.status(400).json({ message: 'Cada ítem debe incluir un ID de producto válido.' });
  const products = await Product.find({ _id: { $in: validIds } });
  const productsById = new Map(products.map((product) => [product._id.toString(), product]));
  const items = requestItems.map((item) => {
    const product = productsById.get(item.id);
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || product.stock < quantity) return null;
    return { id: product._id.toString(), title: product.name, quantity, unit_price: product.price, currency_id: 'ARS' };
  });
  if (items.some((item) => !item)) return res.status(400).json({ message: 'Hay productos inexistentes o sin stock suficiente.' });
  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const frontendBasePath = (process.env.FRONTEND_BASE_PATH || '').replace(/^\/?/, '/').replace(/\/$/, '');
  const backendUrl = (process.env.BACKEND_URL || '').replace(/\/$/, '');
  // MercadoPago rechaza auto_return cuando back_url.success apunta a localhost:
  // en local se omite y MP muestra el botón "Volver al sitio" en vez de redirigir solo.
  const isLocalFrontend = /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(frontendUrl);
  const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN, options: { timeout: 5000 } });
  const preference = new Preference(client);
  const result = await preference.create({ body: {
    items,
    payer: { email: req.user.email },
    back_urls: { success: `${frontendUrl}${frontendBasePath}/payment/success`, failure: `${frontendUrl}${frontendBasePath}/payment/failure`, pending: `${frontendUrl}${frontendBasePath}/payment/pending` },
    ...(isLocalFrontend ? {} : { auto_return: 'approved' }),
    ...(backendUrl ? { notification_url: `${backendUrl}/api/payments/webhook` } : {}),
    // La referencia permite al webhook saber qué orden actualizar con el estado del pago.
    external_reference: mongoose.isValidObjectId(req.body.orderId) ? String(req.body.orderId) : req.user.id,
  } });
  res.status(201).json({ init_point: result.init_point, preference_id: result.id });
}

// Estado del pago en MercadoPago → estado de la orden en nuestra base.
const PAYMENT_STATUS = {
  approved: 'approved',
  rejected: 'rejected',
  cancelled: 'rejected',
  refunded: 'rejected',
  charged_back: 'rejected',
  pending: 'pending',
  in_process: 'pending',
  authorized: 'pending',
};

// Consulta el pago en la API de Mercado Pago. Según cómo se haya creado la app
// en MP, el recurso es /payments o /collections (API de Orders): se prueba uno
// y se cae al otro. Se usa fetch directo porque el SDK solo conoce /payments.
async function fetchPayment(paymentId) {
  const headers = { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` };
  for (const resource of ['payments', 'collections']) {
    const response = await fetch(`https://api.mercadopago.com/${resource}/${paymentId}`, { headers });
    if (response.ok) return response.json();
  }
  return null;
}

// La external_reference de la preferencia es el id de la orden. En preferencias
// antiguas era el id del usuario: en ese caso se toma su última orden pendiente.
async function findOrder(reference) {
  if (!mongoose.isValidObjectId(reference)) return null;
  const order = await Order.findById(reference);
  if (order) return order;
  return Order.findOne({ userId: reference, paymentStatus: 'pending' }).sort({ createdAt: -1 });
}

export async function webhook(req, res) {
  // Mercado Pago notifica por query (?type=payment&data.id=...) o por body JSON.
  const type = req.body?.type ?? req.query.type ?? req.query.topic;
  const paymentId = req.body?.data?.id ?? req.query['data.id'] ?? (type === 'payment' ? req.query.id : undefined);

  // Siempre se responde 200, aunque no haya nada que procesar, para que MP no reintente.
  if (type !== 'payment' || !paymentId) return res.sendStatus(200);

  try {
    // La información del pago se consulta en la API de MP: nadie puede falsificar el estado
    // enviando una notificación inventada a este endpoint.
    const payment = await fetchPayment(String(paymentId));
    if (!payment) throw new Error(`pago ${paymentId} no encontrado en la API de MP`);
    const paymentStatus = PAYMENT_STATUS[payment.status];
    const order = paymentStatus ? await findOrder(payment.external_reference) : null;
    if (order && order.paymentStatus !== paymentStatus) {
      order.paymentStatus = paymentStatus;
      await order.save();
      console.log(`Webhook: orden ${order._id} → ${paymentStatus} (pago ${paymentId}: ${payment.status})`);
    }
  } catch (error) {
    // MP puede avisar antes de que el pago sea consultable; se responde igual y MP reintenta.
    console.error('Webhook: no se pudo procesar la notificación:', error.message);
  }
  res.sendStatus(200);
}
