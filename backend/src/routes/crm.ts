import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { crmController } from '../controllers/crmController';

const router = Router();

router.use(authMiddleware);

router.get('/leads', crmController.listLeads);
router.post('/leads', crmController.createLead);
router.get('/leads/:id', crmController.getLead);
router.put('/leads/:id', crmController.updateLead);

export default router;