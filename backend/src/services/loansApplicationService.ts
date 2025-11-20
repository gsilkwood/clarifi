import { PrismaClient, LoanPrimaryStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const loansApplicationService = {
  create: async (payload: any, userId: string) => {
    const borrowerEmail = payload?.step2?.email;
    if (!borrowerEmail) throw new Error('Borrower email is required');

    const firstName = payload?.step2?.firstName || '';
    const lastName = payload?.step2?.lastName || '';
    const phone = payload?.step2?.phone || '';
    const creditScore = Number(payload?.step3?.creditScore || 0);
    const annualIncome = Number(payload?.step3?.annualIncome || 0);
    const loanType = payload?.step1?.loanType;
    const estimatedAmount = Number(payload?.step1?.estimatedAmount || 0);
    const loanPurpose = payload?.step1?.loanPurpose || '';
    const desiredTermMonths = Number(payload?.step5?.desiredTermMonths || 0);

    const user = await prisma.user.upsert({
      where: { email: borrowerEmail },
      update: { firstName, lastName, phone },
      create: {
        email: borrowerEmail,
        password: 'placeholder',
        firstName,
        lastName,
      },
    });

    const borrower = await prisma.borrower.upsert({
      where: { userId: user.id },
      update: { companyName: undefined, creditScore, annualIncome },
      create: { userId: user.id, creditScore, annualIncome },
    });

    const program = await prisma.loanProgram.findFirst({
      where: { type: loanType || undefined, isActive: true },
      orderBy: { createdAt: 'asc' },
    });

    if (!program) throw new Error('No active loan program found');

    if (estimatedAmount < program.minAmount || estimatedAmount > program.maxAmount) {
      throw new Error('Estimated amount out of program bounds');
    }

    const loan = await prisma.loan.create({
      data: {
        borrowerId: borrower.id,
        loanProgramId: program.id,
        loanOfficerId: userId || undefined,
        amount: estimatedAmount,
        rate: program.defaultRate || 0,
        term: Math.max(desiredTermMonths || 0, 1),
        purpose: loanPurpose,
        primaryStatus: LoanPrimaryStatus.APP_STARTED,
      },
      include: { borrower: true, loanProgram: true },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Loan',
        entityId: loan.id,
        action: 'APPLICATION_CREATE',
        changes: JSON.stringify({ loanType, estimatedAmount, desiredTermMonths }),
      },
    });

    return { loan };
  },
};