import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { asyncHandler } from '../middlewares/async.middleware.js';
import { requireAdmin, verifyToken } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { deleteUser, getUserById, getUsers, login, register, updateUser } from '../controllers/users.controller.js';

const router = Router();

// Evita fuerza bruta contra /login: máximo 10 intentos cada 15 minutos por IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Demasiados intentos de inicio de sesión. Probá de nuevo en unos minutos.' },
});

router.post('/login', loginLimiter, asyncHandler(login));
router.post('/', asyncHandler(register));
router.get('/', verifyToken, requireAdmin, asyncHandler(getUsers));
router.get('/:id', verifyToken, asyncHandler(getUserById));
router.put('/:id', verifyToken, upload.single('avatar'), asyncHandler(updateUser));
router.delete('/:id', verifyToken, requireAdmin, asyncHandler(deleteUser));
export default router;
