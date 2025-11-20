import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getWorkflowStats,
  getPendingAutoTransitions,
  getAvailableTransitions,
  getEmailTemplates,
  getTaskTypes,
  getTasksByCategory,
  getOverdueTasks,
  getUpcomingTasks,
  getWorkflowSummary,
  triggerManualTransition,
} from '../controllers/workflowController';

const router = Router();

router.use(authMiddleware);

router.get('/stats', getWorkflowStats);
router.get('/pending', getPendingAutoTransitions);
router.get('/email-templates', getEmailTemplates);
router.get('/task-types', getTaskTypes);
router.get('/tasks/:category', getTasksByCategory);
router.get('/overdue-tasks', getOverdueTasks);
router.get('/upcoming-tasks', getUpcomingTasks);
router.get('/summary', getWorkflowSummary);
router.post('/transition', triggerManualTransition);

router.get('/loans/:loanId/transitions', getAvailableTransitions);

export default router;