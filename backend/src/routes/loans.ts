import { Router } from 'express';
import { loanController } from '../controllers/loanController';
import { authMiddleware } from '../middleware/auth';
import { loansApplicationController } from '../controllers/loansApplicationController';

const router = Router();

// All loan routes require authentication
router.use(authMiddleware);

// Loan endpoints
router.get('/', loanController.getLoans);
router.post('/', loanController.createLoan);
router.post('/applications', loansApplicationController.createApplication);
router.get('/:loanId', loanController.getLoanById);
router.put('/:loanId', loanController.updateLoan);
router.post('/:loanId/transition', loanController.transitionStatus);

// Loan programs
router.get('/programs/list', loanController.getLoanPrograms);

// Borrower endpoints
router.get('/borrowers/list', loanController.getBorrowers);
router.get('/borrowers/:borrowerId', loanController.getBorrowerById);

export default router;
