import { Response } from 'express';
import { AuthRequest } from '../types';
import { crmService } from '../services/crmService';

export const crmController = {
  listLeads: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const skip = parseInt((req.query.skip as string) || '0');
      const take = parseInt((req.query.take as string) || '20');
      const status = req.query.status as string | undefined;
      const ownerId = req.query.ownerId as string | undefined;
      const search = req.query.search as string | undefined;

      if (isNaN(skip) || skip < 0) {
        res.status(400).json({ error: 'INVALID_SKIP', message: 'Skip must be a non-negative number' });
        return;
      }

      if (isNaN(take) || take < 1 || take > 100) {
        res.status(400).json({ error: 'INVALID_TAKE', message: 'Take must be between 1 and 100' });
        return;
      }

      const result = await crmService.listLeads({ skip, take, status, ownerId, search });
      res.status(200).json(result);
      return;
    } catch (error) {
      console.error('[CRM] Error listing leads:', error);
      res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Failed to list leads' });
      return;
    }
  },

  createLead: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { source, firstName, lastName, email, phone, status, attributes } = req.body;

      if (!email && !phone) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Email or phone is required' });
        return;
      }

      if (email && !isValidEmail(email)) {
        res.status(400).json({ error: 'INVALID_EMAIL', message: 'Invalid email format' });
        return;
      }

      if (phone && !isValidPhone(phone)) {
        res.status(400).json({ error: 'INVALID_PHONE', message: 'Invalid phone format' });
        return;
      }

      const leadData = {
        source: source || 'direct',
        firstName: firstName?.trim(),
        lastName: lastName?.trim(),
        email: email?.trim().toLowerCase(),
        phone: phone?.trim(),
        status: status || 'new',
        ownerId: req.user?.userId,
        attributes: attributes || {},
      };

      const lead = await crmService.createLead(leadData);
      res.status(201).json(lead);
      return;
    } catch (error: unknown) {
      console.error('[CRM] Error creating lead:', error);
      if ((error as { code?: string }).code === 'DUPLICATE_LEAD') {
        res.status(409).json({ error: 'DUPLICATE_LEAD', message: 'Lead already exists' });
        return;
      }
      res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Failed to create lead' });
      return;
    }
  },

  getLead: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Lead ID is required' });
        return;
      }

      const lead = await crmService.getLeadById(id);

      if (!lead) {
        res.status(404).json({ error: 'LEAD_NOT_FOUND', message: 'Lead not found' });
        return;
      }

      res.status(200).json(lead);
      return;
    } catch (error) {
      console.error('[CRM] Error getting lead:', error);
      res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Failed to get lead' });
      return;
    }
  },

  updateLead: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (!id) {
        res.status(400).json({ error: 'INVALID_REQUEST', message: 'Lead ID is required' });
        return;
      }

      if (updates.email && !isValidEmail(updates.email)) {
        res.status(400).json({ error: 'INVALID_EMAIL', message: 'Invalid email format' });
        return;
      }

      if (updates.phone && !isValidPhone(updates.phone)) {
        res.status(400).json({ error: 'INVALID_PHONE', message: 'Invalid phone format' });
        return;
      }

      const lead = await crmService.updateLead(id, updates);

      if (!lead) {
        res.status(404).json({ error: 'LEAD_NOT_FOUND', message: 'Lead not found' });
        return;
      }

      res.status(200).json(lead);
      return;
    } catch (error) {
      console.error('[CRM] Error updating lead:', error);
      res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Failed to update lead' });
      return;
    }
  },
};

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}