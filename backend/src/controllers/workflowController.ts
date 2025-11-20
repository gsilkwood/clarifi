import { Response } from 'express';
import { AuthRequest } from '../types';
import { WorkflowService } from '../services/workflowService';
import { TaskAutomationService } from '../services/taskAutomationService';
import { EmailService } from '../services/emailService';

/**
 * Get workflow statistics
 * GET /api/admin/workflow/stats
 */
export const getWorkflowStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await WorkflowService.getWorkflowStats();
    res.json({ data: stats });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workflow stats' });
    return;
  }
};

/**
 * Get pending auto-transitions
 * GET /api/admin/workflow/pending
 */
export const getPendingAutoTransitions = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pending = await WorkflowService.getPendingAutoTransitions();
    res.json({ data: pending, count: pending.length });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending transitions' });
    return;
  }
};

/**
 * Get available transitions for loan
 * GET /api/loans/:loanId/workflow/transitions
 */
export const getAvailableTransitions = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentStatus = _req.query.currentStatus as string | undefined;

    if (!currentStatus) {
      res.status(400).json({ error: 'currentStatus is required' });
      return;
    }

    const transitions = WorkflowService.getAvailableTransitions(currentStatus as any);
    res.json({ data: { currentStatus, availableTransitions: transitions } });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transitions' });
    return;
  }
};

/**
 * Get email templates
 * GET /api/admin/workflow/email-templates
 */
export const getEmailTemplates = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const templates = EmailService.getAvailableTemplates();
    res.json({ data: templates, count: templates.length });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch email templates' });
    return;
  }
};

/**
 * Get task automation types
 * GET /api/admin/workflow/task-types
 */
export const getTaskTypes = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const taskTypes = TaskAutomationService.getTaskTypes();
    res.json({ data: taskTypes, count: taskTypes.length });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch task types' });
    return;
  }
};

/**
 * Get tasks by category
 * GET /api/admin/workflow/tasks/:category
 */
export const getTasksByCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { category } = req.params;
    const tasks = TaskAutomationService.getTasksByCategory(category);
    res.json({ data: tasks });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks by category' });
    return;
  }
};

/**
 * Get overdue tasks
 * GET /api/admin/workflow/overdue-tasks
 */
export const getOverdueTasks = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tasks = await TaskAutomationService.getOverdueTasks();
    res.json({ data: tasks, count: tasks.length });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch overdue tasks' });
    return;
  }
};

/**
 * Get upcoming tasks (next 7 days)
 * GET /api/admin/workflow/upcoming-tasks
 */
export const getUpcomingTasks = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tasks = await TaskAutomationService.getUpcomingTasks();
    res.json({ data: tasks, count: tasks.length });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch upcoming tasks' });
    return;
  }
};

/**
 * Get workflow summary
 * GET /api/admin/workflow/summary
 */
export const getWorkflowSummary = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [stats, pending, overdue, upcoming] = await Promise.all([
      WorkflowService.getWorkflowStats(),
      WorkflowService.getPendingAutoTransitions(),
      TaskAutomationService.getOverdueTasks(),
      TaskAutomationService.getUpcomingTasks(),
    ]);

    res.json({
      data: {
        loanStats: stats,
        pendingTransitions: pending.length,
        overdueTasks: overdue.length,
        upcomingTasks: upcoming.length,
      },
    });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workflow summary' });
    return;
  }
};

/**
 * Trigger manual workflow transition
 * POST /api/admin/workflow/transition
 */
export const triggerManualTransition = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId, newStatus } = req.body;

    if (!loanId || !newStatus) {
      res.status(400).json({ error: 'loanId and newStatus are required' });
      return;
    }

    // Trigger automation
    await WorkflowService.processWorkflowAutomation(loanId, 'PROCESSING' as any, newStatus, req.user?.userId || '');

    res.json({ message: 'Workflow transition triggered' });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger workflow transition' });
    return;
  }
};
