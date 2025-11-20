import { Response } from 'express';
import { AuthRequest } from '../types';
import { aiService } from '../services/aiService';

export const aiController = {
  evaluate: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;

      if (!loanId) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Loan ID is required' });
        return;
      }

      const result = await aiService.evaluateScorecard(loanId);
      res.status(200).json(result);
      return;
    } catch (error: unknown) {
      console.error('[AI] Error evaluating scorecard:', error);

      if ((error as Error).message === 'Loan not found') {
        res.status(404).json({ error: 'LOAN_NOT_FOUND', message: 'Loan not found' });
        return;
      }

      res.status(500).json({
        error: 'EVALUATION_FAILED',
        message: (error as Error).message || 'Failed to evaluate loan',
      });
      return;
    }
  },

  explain: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;

      if (!loanId) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Loan ID is required' });
        return;
      }

      const result = await aiService.explainScorecard(loanId);
      res.status(200).json(result);
      return;
    } catch (error: unknown) {
      console.error('[AI] Error explaining scorecard:', error);

      if ((error as Error).message === 'Loan not found') {
        res.status(404).json({ error: 'LOAN_NOT_FOUND', message: 'Loan not found' });
        return;
      }

      res.status(500).json({
        error: 'EXPLAIN_FAILED',
        message: (error as Error).message || 'Failed to explain scorecard',
      });
      return;
    }
  },

  applyDecision: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;
      const { outcome } = req.body;

      if (!loanId) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Loan ID is required' });
        return;
      }

      if (!outcome) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Outcome is required' });
        return;
      }

      if (!req.user?.userId) {
        res.status(401).json({ error: 'UNAUTHORIZED', message: 'User ID not found' });
        return;
      }

      const updated = await aiService.applyDecision(loanId, outcome, req.user.userId);
      res.status(200).json(updated);
      return;
    } catch (error: unknown) {
      console.error('[AI] Error applying decision:', error);

      const errorMessage = (error as Error).message || '';

      if (errorMessage === 'Loan not found') {
        res.status(404).json({ error: 'LOAN_NOT_FOUND', message: 'Loan not found' });
        return;
      }

      if (errorMessage.includes('Invalid outcome')) {
        res.status(400).json({ error: 'INVALID_OUTCOME', message: errorMessage });
        return;
      }

      res.status(500).json({
        error: 'APPLY_DECISION_FAILED',
        message: errorMessage || 'Failed to apply decision',
      });
      return;
    }
  },

  recordFeedback: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId, decisionId } = req.params;
      const { label, notes } = req.body;

      if (!loanId || !decisionId) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Loan ID and Decision ID are required' });
        return;
      }

      if (!label) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Feedback label is required' });
        return;
      }

      if (!req.user?.userId) {
        res.status(401).json({ error: 'UNAUTHORIZED', message: 'User ID not found' });
        return;
      }

      const feedback = await aiService.recordFeedback(loanId, decisionId, label, notes || '', req.user.userId);
      res.status(201).json(feedback);
      return;
    } catch (error: unknown) {
      console.error('[AI] Error recording feedback:', error);

      const errorMessage = (error as Error).message || '';

      if (errorMessage.includes('not found')) {
        res.status(404).json({ error: 'NOT_FOUND', message: errorMessage });
        return;
      }

      res.status(500).json({
        error: 'FEEDBACK_FAILED',
        message: errorMessage || 'Failed to record feedback',
      });
      return;
    }
  },
};