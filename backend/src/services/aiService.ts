import { PrismaClient, LoanPrimaryStatus } from '@prisma/client';

const prisma = new PrismaClient();

type DecisionOutcome = 'approve' | 'decline' | 'refer';

const VALID_OUTCOMES: DecisionOutcome[] = ['approve', 'decline', 'refer'];

const SCORING_WEIGHTS = {
  creditScore: 0.35,
  income: 0.25,
  dti: 0.20,
  loanAmount: 0.15,
  employmentHistory: 0.05,
};

const THRESHOLDS = {
  autoApprove: 750,
  autoDecline: 500,
  minCreditScore: 580,
  minIncome: 25000,
  maxDTI: 0.43,
};

export const aiService = {
  evaluateScorecard: async (loanId: string) => {
    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
      include: { borrower: true, loanProgram: true },
    });

    if (!loan) {
      throw new Error('Loan not found');
    }

    const creditScore = loan.borrower?.creditScore || 0;
    const income = loan.borrower?.annualIncome || 0;
    const amount = loan.amount || 0;
    const rate = loan.rate || 0;
    const term = loan.term || 0;

    const monthlyIncome = income / 12;
    const monthlyPayment = calculateMonthlyPayment(amount, rate, term);
    const dti = monthlyIncome > 0 ? monthlyPayment / monthlyIncome : 1;

    const creditScorePoints = calculateCreditScorePoints(creditScore) * SCORING_WEIGHTS.creditScore;
    const incomePoints = calculateIncomePoints(income) * SCORING_WEIGHTS.income;
    const dtiPoints = calculateDTIPoints(dti) * SCORING_WEIGHTS.dti;
    const amountPoints = calculateAmountPoints(amount, loan.loanProgram) * SCORING_WEIGHTS.loanAmount;
    const employmentPoints = 50 * SCORING_WEIGHTS.employmentHistory;

    const totalScore = creditScorePoints + incomePoints + dtiPoints + amountPoints + employmentPoints;
    const normalizedScore = Math.max(0, Math.min(1000, totalScore));

    const reasons: string[] = [];
    const riskFactors: string[] = [];

    if (creditScore < THRESHOLDS.minCreditScore) {
      reasons.push('Credit score below minimum threshold');
      riskFactors.push('low_credit_score');
    } else if (creditScore < 650) {
      riskFactors.push('moderate_credit_score');
    }

    if (income < THRESHOLDS.minIncome) {
      reasons.push('Income below minimum threshold');
      riskFactors.push('insufficient_income');
    }

    if (dti > THRESHOLDS.maxDTI) {
      reasons.push('Debt-to-income ratio exceeds maximum');
      riskFactors.push('high_dti');
    }

    if (amount > (loan.loanProgram?.maxAmount || Infinity)) {
      reasons.push('Loan amount exceeds program maximum');
      riskFactors.push('amount_exceeds_max');
    }

    if (amount < (loan.loanProgram?.minAmount || 0)) {
      reasons.push('Loan amount below program minimum');
      riskFactors.push('amount_below_min');
    }

    let outcome: DecisionOutcome = 'refer';
    let confidence = 0.5;

    if (normalizedScore >= THRESHOLDS.autoApprove && reasons.length === 0) {
      outcome = 'approve';
      confidence = Math.min(0.95, 0.75 + (normalizedScore - THRESHOLDS.autoApprove) / 1000);
    } else if (normalizedScore < THRESHOLDS.autoDecline || creditScore < THRESHOLDS.minCreditScore || income < THRESHOLDS.minIncome) {
      outcome = 'decline';
      confidence = Math.min(0.95, 0.75 + (THRESHOLDS.autoDecline - normalizedScore) / 1000);
    } else {
      outcome = 'refer';
      confidence = 0.5 + (riskFactors.length > 0 ? -0.1 * riskFactors.length : 0.1);
    }

    const conditions: string[] = [];
    if (outcome !== 'decline') {
      if (!loan.borrower?.annualIncome) conditions.push('Income verification required');
      if (amount > 250000) conditions.push('Property appraisal required');
      if (!loan.borrower?.creditScore) conditions.push('Credit report required');
      if (dti > 0.36) conditions.push('Additional documentation required for high DTI');
    }

    const decision = await prisma.aiDecision.create({
      data: {
        loanId,
        outcome,
        score: normalizedScore,
        confidence,
        reasons: {
          primaryReasons: reasons,
          riskFactors,
          conditions,
          scoreBreakdown: {
            creditScore: creditScorePoints,
            income: incomePoints,
            dti: dtiPoints,
            loanAmount: amountPoints,
            employment: employmentPoints,
            total: normalizedScore,
          },
        },
        requiresHuman: outcome === 'refer' || confidence < 0.7,
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Loan',
        entityId: loanId,
        action: 'AI_DECISION_CREATED',
        changes: JSON.stringify({
          decisionId: decision.id,
          score: normalizedScore,
          outcome,
          confidence,
          reasons,
          conditions,
        }),
      },
    });

    const alternatives =
      outcome === 'decline'
        ? await prisma.loanProgram.findMany({
            where: {
              isActive: true,
              minAmount: { lte: amount * 0.8 },
              maxAmount: { gte: amount * 0.8 },
            },
            take: 3,
          })
        : [];

    const suggested = alternatives.map((p) => ({
      id: p.id,
      name: p.name,
      type: p.type,
      suggestedAmount: amount * 0.8,
    }));

    return {
      decisionId: decision.id,
      score: normalizedScore,
      outcome,
      confidence,
      reasons,
      conditions,
      riskFactors,
      alternatives: suggested,
      requiresHumanReview: decision.requiresHuman,
    };
  },

  explainScorecard: async (loanId: string) => {
    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
      include: {
        borrower: true,
        loanProgram: true,
        aiDecisions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!loan) {
      throw new Error('Loan not found');
    }

    const creditScore = loan.borrower?.creditScore || 0;
    const income = loan.borrower?.annualIncome || 0;
    const amount = loan.amount || 0;
    const rate = loan.rate || 0;
    const term = loan.term || 0;

    const monthlyIncome = income / 12;
    const monthlyPayment = calculateMonthlyPayment(amount, rate, term);
    const dti = monthlyIncome > 0 ? monthlyPayment / monthlyIncome : 1;

    const latestDecision = loan.aiDecisions[0];

    return {
      features: {
        creditScore,
        annualIncome: income,
        loanAmount: amount,
        rate,
        term,
        monthlyIncome,
        monthlyPayment,
        dti,
      },
      scoreBreakdown: latestDecision?.reasons
        ? (latestDecision.reasons as { scoreBreakdown?: unknown }).scoreBreakdown
        : null,
      featureImportance: {
        creditScore: SCORING_WEIGHTS.creditScore,
        income: SCORING_WEIGHTS.income,
        dti: SCORING_WEIGHTS.dti,
        loanAmount: SCORING_WEIGHTS.loanAmount,
        employmentHistory: SCORING_WEIGHTS.employmentHistory,
      },
      thresholds: THRESHOLDS,
      latestDecision: latestDecision
        ? {
            id: latestDecision.id,
            outcome: latestDecision.outcome,
            score: latestDecision.score,
            confidence: latestDecision.confidence,
            createdAt: latestDecision.createdAt,
          }
        : null,
    };
  },

  applyDecision: async (loanId: string, outcome: string, userId: string) => {
    if (!VALID_OUTCOMES.includes(outcome as DecisionOutcome)) {
      throw new Error(`Invalid outcome: ${outcome}. Must be one of: ${VALID_OUTCOMES.join(', ')}`);
    }

    const loan = await prisma.loan.findUnique({ where: { id: loanId } });

    if (!loan) {
      throw new Error('Loan not found');
    }

    let toStatus = loan.primaryStatus;

    if (outcome === 'approve') {
      toStatus = 'PRE_APPROVED' as LoanPrimaryStatus;
    } else if (outcome === 'decline') {
      toStatus = 'ARCHIVED' as LoanPrimaryStatus;
    } else if (outcome === 'refer') {
      toStatus = 'UNDERWRITING' as LoanPrimaryStatus;
    }

    const updated = await prisma.loan.update({
      where: { id: loanId },
      data: { primaryStatus: toStatus },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Loan',
        entityId: loanId,
        action: 'AI_DECISION_APPLIED',
        changes: JSON.stringify({
          outcome,
          previousStatus: loan.primaryStatus,
          newStatus: toStatus,
        }),
      },
    });

    return updated;
  },

  recordFeedback: async (loanId: string, decisionId: string, label: string, notes: string, userId: string) => {
    const decision = await prisma.aiDecision.findUnique({ where: { id: decisionId } });

    if (!decision || decision.loanId !== loanId) {
      throw new Error('Decision not found for this loan');
    }

    const feedback = await prisma.aiFeedback.create({
      data: {
        loanId,
        decisionId,
        label,
        notes,
        submittedBy: userId,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'AiDecision',
        entityId: decisionId,
        action: 'AI_FEEDBACK_RECORDED',
        changes: JSON.stringify({ label, notes }),
      },
    });

    return feedback;
  },
};

function calculateCreditScorePoints(creditScore: number): number {
  if (creditScore >= 800) return 350;
  if (creditScore >= 740) return 300;
  if (creditScore >= 670) return 250;
  if (creditScore >= 620) return 180;
  if (creditScore >= 580) return 100;
  return 0;
}

function calculateIncomePoints(income: number): number {
  if (income >= 150000) return 250;
  if (income >= 100000) return 200;
  if (income >= 75000) return 160;
  if (income >= 50000) return 120;
  if (income >= 30000) return 80;
  return 0;
}

function calculateDTIPoints(dti: number): number {
  if (dti <= 0.28) return 200;
  if (dti <= 0.36) return 150;
  if (dti <= 0.43) return 100;
  if (dti <= 0.50) return 50;
  return 0;
}

function calculateAmountPoints(amount: number, program: { minAmount: number; maxAmount: number } | null): number {
  if (!program) return 50;

  const range = program.maxAmount - program.minAmount;
  const position = (amount - program.minAmount) / range;

  if (position < 0 || position > 1) return 0;

  if (position <= 0.5) return 100 + position * 100;
  return 150 - (position - 0.5) * 100;
}

function calculateMonthlyPayment(principal: number, annualRate: number, termMonths: number): number {
  if (annualRate === 0) return principal / termMonths;

  const monthlyRate = annualRate / 100 / 12;
  const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);

  return payment;
}