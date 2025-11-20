import { Response } from 'express';
import { loanService } from '../services/loanService';
import { WorkflowService } from '../services/workflowService';
import { AuthRequest } from '../types';
import { LoanPrimaryStatus } from '@prisma/client';

export const loanController = {
  // Get all loans
  getLoans: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const skip = parseInt(req.query.skip as string) || 0;
      const take = parseInt(req.query.take as string) || 20;
      const borrowerId = req.query.borrowerId as string;
      const primaryStatus = req.query.primaryStatus as LoanPrimaryStatus;
      const loanOfficerId = req.query.loanOfficerId as string;

      const result = await loanService.getAllLoans(skip, take, {
        borrowerId,
        primaryStatus,
        loanOfficerId,
      });

      res.status(200).json(result);
      return;
    } catch (error: any) {
      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to fetch loans',
          code: 'FETCH_LOANS_ERROR',
        },
      });
      return;
    }
  },

  // Get single loan
  getLoanById: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;

      const loan = await loanService.getLoanById(loanId);

      res.status(200).json(loan);
      return;
    } catch (error: any) {
      if (error.message === 'Loan not found') {
        res.status(404).json({
          error: {
            status: 404,
            message: 'Loan not found',
            code: 'LOAN_NOT_FOUND',
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to fetch loan',
          code: 'FETCH_LOAN_ERROR',
        },
      });
      return;
    }
  },

  // Create loan
  createLoan: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { borrowerId, loanProgramId, amount, rate, term, purpose } = req.body;

      if (!borrowerId || !loanProgramId || !amount || rate === undefined || !term) {
        res.status(400).json({
          error: {
            status: 400,
            message: 'Missing required fields',
            code: 'INVALID_REQUEST',
          },
        });
        return;
      }

      const loan = await loanService.createLoan({
        borrowerId,
        loanProgramId,
        loanOfficerId: req.user?.userId,
        amount,
        rate,
        term,
        purpose,
      });

      res.status(201).json(loan);
      return;
    } catch (error: any) {
      res.status(400).json({
        error: {
          status: 400,
          message: error.message || 'Failed to create loan',
          code: 'CREATE_LOAN_ERROR',
        },
      });
      return;
    }
  },

  // Update loan
  updateLoan: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;
      const { amount, rate, term, purpose, loanOfficerId } = req.body;

      const loan = await loanService.updateLoan(
        loanId,
        { amount, rate, term, purpose, loanOfficerId },
        req.user?.userId || ''
      );

      res.status(200).json(loan);
      return;
    } catch (error: any) {
      if (error.message === 'Loan not found') {
        res.status(404).json({
          error: {
            status: 404,
            message: 'Loan not found',
            code: 'LOAN_NOT_FOUND',
          },
        });
        return;
      }

      res.status(400).json({
        error: {
          status: 400,
          message: error.message || 'Failed to update loan',
          code: 'UPDATE_LOAN_ERROR',
        },
      });
      return;
    }
  },

  // Transition loan status
  transitionStatus: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { loanId } = req.params;
      const { newStatus } = req.body;

      if (!newStatus) {
        res.status(400).json({
          error: {
            status: 400,
            message: 'newStatus is required',
            code: 'INVALID_REQUEST',
          },
        });
        return;
      }

      const current = await loanService.getLoanById(loanId);
      const loan = await loanService.transitionLoanStatus(
        loanId,
        newStatus as LoanPrimaryStatus,
        req.user?.userId || ''
      );

      await WorkflowService.processWorkflowAutomation(
        loanId,
        current.primaryStatus,
        newStatus as LoanPrimaryStatus,
        req.user?.userId || ''
      );

      res.status(200).json(loan);
      return;
    } catch (error: any) {
      if (error.message === 'Loan not found') {
        res.status(404).json({
          error: {
            status: 404,
            message: 'Loan not found',
            code: 'LOAN_NOT_FOUND',
          },
        });
        return;
      }

      res.status(400).json({
        error: {
          status: 400,
          message: error.message || 'Failed to transition loan status',
          code: 'STATUS_TRANSITION_ERROR',
        },
      });
      return;
    }
  },

  // Get loan programs
  getLoanPrograms: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const type = req.query.type as 'REAL_ESTATE' | 'BUSINESS' | undefined;

      const programs = await loanService.getLoanPrograms(type);

      res.status(200).json(programs);
      return;
    } catch (error: any) {
      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to fetch loan programs',
          code: 'FETCH_PROGRAMS_ERROR',
        },
      });
      return;
    }
  },

  // Get borrowers
  getBorrowers: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const skip = parseInt(req.query.skip as string) || 0;
      const take = parseInt(req.query.take as string) || 20;

      const result = await loanService.getBorrowers(skip, take);

      res.status(200).json(result);
      return;
    } catch (error: any) {
      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to fetch borrowers',
          code: 'FETCH_BORROWERS_ERROR',
        },
      });
      return;
    }
  },

  // Get borrower by ID
  getBorrowerById: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { borrowerId } = req.params;

      const borrower = await loanService.getBorrowerById(borrowerId);

      res.status(200).json(borrower);
      return;
    } catch (error: any) {
      if (error.message === 'Borrower not found') {
        res.status(404).json({
          error: {
            status: 404,
            message: 'Borrower not found',
            code: 'BORROWER_NOT_FOUND',
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to fetch borrower',
          code: 'FETCH_BORROWER_ERROR',
        },
      });
      return;
    }
  },
};
