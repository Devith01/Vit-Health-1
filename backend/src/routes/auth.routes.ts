import { Router } from 'express';
import { login, getMe, logout, registerStudent } from '../controllers/auth.controller.js';
import { authenticateUser } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/register', registerStudent);
router.get('/me', authenticateUser, getMe);
router.post('/logout', authenticateUser, logout);

export default router;
