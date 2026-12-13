import { Router } from 'express';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { createPreference, webhook } from '../controllers/payments.controller.js';

const router = Router();
router.post('/create-preference', verifyToken, asyncHandler(createPreference));
router.post('/webhook', asyncHandler(webhook));
export default router;
