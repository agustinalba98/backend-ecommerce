import { Router } from 'express';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { requireAdmin, verifyToken } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { deleteUser, getUserById, getUsers, login, register, updateUser } from '../controllers/users.controller.js';

const router = Router();
router.post('/login', asyncHandler(login));
router.post('/', asyncHandler(register));
router.get('/', verifyToken, requireAdmin, asyncHandler(getUsers));
router.get('/:id', verifyToken, asyncHandler(getUserById));
router.put('/:id', verifyToken, upload.single('avatar'), asyncHandler(updateUser));
router.delete('/:id', verifyToken, requireAdmin, asyncHandler(deleteUser));
export default router;
