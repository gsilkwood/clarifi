import { Response } from 'express';
import { AuthRequest } from '../types';
import { loansApplicationService } from '../services/loansApplicationService';

export const loansApplicationController = {
  createApplication: async (req: AuthRequest, res: Response) => {
    try {
      const result = await loansApplicationService.create(req.body, req.user?.userId || '');
      res.status(201).json(result);
    } catch (error: any) {
      const message = error.message || 'Failed to create application';
      res.status(400).json({ error: { status: 400, message, code: 'CREATE_APPLICATION_ERROR' } });
    }
  },
};