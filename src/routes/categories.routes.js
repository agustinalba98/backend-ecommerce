import { Router } from 'express';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { requireAdmin, verifyToken } from '../middlewares/auth.middleware.js';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../controllers/categories.controller.js';

const router = Router();
router.get('/', asyncHandler(getCategories));
router.post('/', verifyToken, requireAdmin, asyncHandler(createCategory));
router.put('/:id', verifyToken, requireAdmin, asyncHandler(updateCategory));
router.delete('/:id', verifyToken, requireAdmin, asyncHandler(deleteCategory));
export default router;
