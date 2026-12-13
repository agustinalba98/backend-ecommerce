import { Router } from 'express';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { createOrder, getOrders } from '../controllers/orders.controller.js';

const router = Router();
router.get('/', verifyToken, asyncHandler(getOrders));
router.post('/', verifyToken, asyncHandler(createOrder));
export default router;
