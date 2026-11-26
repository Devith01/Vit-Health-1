import { Router } from 'express';
import { authenticateUser, authorizeRoles } from '../middleware/auth.js';
import { getMyHealthRecords } from '../controllers/healthRecords.controller.js';

const router = Router();
router.get('/', authenticateUser, authorizeRoles('STUDENT'), getMyHealthRecords);

export default router;
