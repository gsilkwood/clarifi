import { PrismaClient, LoanPrimaryStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const loanService = {
  // Get all loans with filtering and pagination
  getAllLoans: async (
    skip: number = 0,
    take: number = 20,
    filters?: { borrowerId?: string; primaryStatus?: LoanPrimaryStatus; loanOfficerId?: string }
  ) => {
    const where: any = {};

    if (filters?.borrowerId) where.borrowerId = filters.borrowerId;
    if (filters?.primaryStatus) where.primaryStatus = filters.primaryStatus;
    if (filters?.loanOfficerId) where.loanOfficerId = filters.loanOfficerId;

    const [loans, total] = await Promise.all([
      prisma.loan.findMany({
        where,
        skip,
        take,
        include: {
          borrower: true,
          loanProgram: true,
          loanOfficer: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.loan.count({ where }),
    ]);

    return { loans, total, page: Math.floor(skip / take) + 1, pageSize: take };
  },

  // Get single loan by ID
  getLoanById: async (loanId: string) => {
    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
      include: {
        borrower: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        loanProgram: true,
        loanOfficer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        documents: true,
        tasks: true,
      },
    });

    if (!loan) {
      throw new Error('Loan not found');
    }

    return loan;
  },

  // Create new loan
  createLoan: async (data: {
    borrowerId: string;
    loanProgramId: string;
    loanOfficerId?: string;
    amount: number;
    rate: number;
    term: number;
    purpose?: string;
  }) => {
    // Validate borrower exists
    const borrower = await prisma.borrower.findUnique({
      where: { id: data.borrowerId },
    });

    if (!borrower) {
      throw new Error('Borrower not found');
    }

    // Validate loan program exists
    const loanProgram = await prisma.loanProgram.findUnique({
      where: { id: data.loanProgramId },
    });

    if (!loanProgram) {
      throw new Error('Loan program not found');
    }

    // Validate amount is within program limits
    if (data.amount < loanProgram.minAmount || data.amount > loanProgram.maxAmount) {
      throw new Error(
        `Loan amount must be between ${loanProgram.minAmount} and ${loanProgram.maxAmount}`
      );
    }

    const loan = await prisma.loan.create({
      data: {
        borrowerId: data.borrowerId,
        loanProgramId: data.loanProgramId,
        loanOfficerId: data.loanOfficerId,
        amount: data.amount,
        rate: data.rate,
        term: data.term,
        purpose: data.purpose,
        primaryStatus: LoanPrimaryStatus.LEAD,
      },
      include: {
        borrower: true,
        loanProgram: true,
        loanOfficer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: data.loanOfficerId || '',
        entityType: 'Loan',
        entityId: loan.id,
        action: 'CREATE',
      },
    });

    return loan;
  },

  // Update loan
  updateLoan: async (
    loanId: string,
    data: {
      amount?: number;
      rate?: number;
      term?: number;
      purpose?: string;
      loanOfficerId?: string;
    },
    userId: string
  ) => {
    const existingLoan = await prisma.loan.findUnique({
      where: { id: loanId },
    });

    if (!existingLoan) {
      throw new Error('Loan not found');
    }

    // If amount is being updated, validate against loan program
    if (data.amount) {
      const loanProgram = await prisma.loanProgram.findUnique({
        where: { id: existingLoan.loanProgramId },
      });

      if (loanProgram) {
        if (data.amount < loanProgram.minAmount || data.amount > loanProgram.maxAmount) {
          throw new Error(
            `Loan amount must be between ${loanProgram.minAmount} and ${loanProgram.maxAmount}`
          );
        }
      }
    }

    const updatedLoan = await prisma.loan.update({
      where: { id: loanId },
      data,
      include: {
        borrower: true,
        loanProgram: true,
        loanOfficer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Loan',
        entityId: loanId,
        action: 'UPDATE',
        changes: JSON.stringify(data),
      },
    });

    return updatedLoan;
  },

  // Transition loan status
  transitionLoanStatus: async (loanId: string, newStatus: LoanPrimaryStatus, userId: string) => {
    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
    });

    if (!loan) {
      throw new Error('Loan not found');
    }

    // Validate status transition is allowed
    const validTransitions: { [key in LoanPrimaryStatus]: LoanPrimaryStatus[] } = {
      [LoanPrimaryStatus.LEAD]: [LoanPrimaryStatus.APP_STARTED, LoanPrimaryStatus.ARCHIVED],
      [LoanPrimaryStatus.APP_STARTED]: [
        LoanPrimaryStatus.COMPLETED_APP,
        LoanPrimaryStatus.LEAD,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.COMPLETED_APP]: [
        LoanPrimaryStatus.PRE_APPROVED,
        LoanPrimaryStatus.APP_STARTED,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.PRE_APPROVED]: [
        LoanPrimaryStatus.PROCESSING,
        LoanPrimaryStatus.COMPLETED_APP,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.PROCESSING]: [
        LoanPrimaryStatus.UNDERWRITING,
        LoanPrimaryStatus.PRE_APPROVED,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.UNDERWRITING]: [
        LoanPrimaryStatus.CLEAR_TO_CLOSE,
        LoanPrimaryStatus.PROCESSING,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.CLEAR_TO_CLOSE]: [
        LoanPrimaryStatus.CLOSING,
        LoanPrimaryStatus.UNDERWRITING,
        LoanPrimaryStatus.ARCHIVED,
      ],
      [LoanPrimaryStatus.CLOSING]: [LoanPrimaryStatus.CLOSED, LoanPrimaryStatus.CLEAR_TO_CLOSE],
      [LoanPrimaryStatus.CLOSED]: [LoanPrimaryStatus.SERVICING, LoanPrimaryStatus.ARCHIVED],
      [LoanPrimaryStatus.SERVICING]: [LoanPrimaryStatus.ARCHIVED],
      [LoanPrimaryStatus.ARCHIVED]: [],
    };

    if (!validTransitions[loan.primaryStatus]?.includes(newStatus)) {
      throw new Error(`Cannot transition from ${loan.primaryStatus} to ${newStatus}`);
    }

    const updatedLoan = await prisma.loan.update({
      where: { id: loanId },
      data: {
        primaryStatus: newStatus,
      },
      include: {
        borrower: true,
        loanProgram: true,
        loanOfficer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Loan',
        entityId: loanId,
        action: 'STATUS_TRANSITION',
        changes: JSON.stringify({
          fromStatus: loan.primaryStatus,
          toStatus: newStatus,
        }),
      },
    });

    return updatedLoan;
  },

  // Get loan programs
  getLoanPrograms: async (type?: 'REAL_ESTATE' | 'BUSINESS') => {
    const where = type ? { type, isActive: true } : { isActive: true };

    return prisma.loanProgram.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  },

  // Get borrowers
  getBorrowers: async (skip: number = 0, take: number = 20) => {
    const [borrowers, total] = await Promise.all([
      prisma.borrower.findMany({
        skip,
        take,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
          loans: {
            select: {
              id: true,
              primaryStatus: true,
              amount: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.borrower.count(),
    ]);

    return { borrowers, total, page: Math.floor(skip / take) + 1, pageSize: take };
  },

  // Get borrower by ID
  getBorrowerById: async (borrowerId: string) => {
    const borrower = await prisma.borrower.findUnique({
      where: { id: borrowerId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        loans: {
          include: {
            loanProgram: true,
          },
        },
      },
    });

    if (!borrower) {
      throw new Error('Borrower not found');
    }

    return borrower;
  },
};
