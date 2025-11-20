import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const db = new PrismaClient();
  const checks: any = {};
  try {
    await db.$queryRaw`SELECT 1`;
    checks.database = { status: 'healthy' };
  } catch {
    checks.database = { status: 'unhealthy' };
  }
  const uploadsDir = path.join(process.cwd(), 'uploads');
  try {
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    checks.fileStorage = { status: 'healthy' };
  } catch {
    checks.fileStorage = { status: 'unhealthy' };
  }
  const health = {
    status: Object.values(checks).every((c: any) => c.status === 'healthy') ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks,
  };
  res.status(health.status === 'healthy' ? 200 : 503).json(health);
});

export default router;
