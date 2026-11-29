import { Router, Request, Response } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  let database: 'connected' | 'disconnected' = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = 'connected';
  } catch {
    database = 'disconnected';
  }

  res.status(200).json({
    status: 'success',
    message: 'VIT-Health API Backend Operational',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    database,
    neonBranch: env.NEON_BRANCH || null,
    version: '1.0.0',
    disclaimer: 'Academic Prototype proposed for VTOP (VIT Bhopal)'
  });
});

export default router;
