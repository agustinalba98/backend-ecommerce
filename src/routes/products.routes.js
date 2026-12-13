import { Router } from 'express';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { requireAdmin, verifyToken } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { createProduct, deleteProduct, getProductById, getProducts, updateProduct } from '../controllers/products.controller.js';

const router = Router();
router.get('/', asyncHandler(getProducts));
router.get('/:id', asyncHandler(getProductById));
router.post('/', verifyToken, requireAdmin, upload.single('image'), asyncHandler(createProduct));
router.put('/:id', verifyToken, requireAdmin, upload.single('image'), asyncHandler(updateProduct));
router.delete('/:id', verifyToken, requireAdmin, asyncHandler(deleteProduct));
export default router;
