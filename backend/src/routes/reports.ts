import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { reportsController } from '../controllers/reportsController';

const router = Router();

router.use(authMiddleware);

router.get('/pipeline', reportsController.pipeline);

export default router;