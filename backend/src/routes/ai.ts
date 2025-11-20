import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { aiController } from '../controllers/aiController';

const router = Router();

router.use(authMiddleware);

router.post('/scorecards/:loanId/evaluate', aiController.evaluate);
router.get('/scorecards/:loanId/explain', aiController.explain);
router.post('/underwriting/:loanId/decision', aiController.applyDecision);
router.post('/feedback/:loanId/:decisionId', aiController.recordFeedback);

export default router;