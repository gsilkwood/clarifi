import { PrismaClient, LoanPrimaryStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface WorkflowRule {
  fromStatus: LoanPrimaryStatus;
  toStatus: LoanPrimaryStatus;
  autoTransition: boolean;
  requiredConditions?: {
    minCreditScore?: number;
    minIncome?: number;
    requiresDocuments?: boolean;
  };
  onTransition?: {
    createTasks?: string[];
    sendEmails?: string[];
    notifyRoles?: string[];
  };
}

// Workflow automation rules matrix
const workflowRules: { [key: string]: WorkflowRule } = {
  'LEAD_TO_APP_STARTED': {
    fromStatus: 'LEAD',
    toStatus: 'APP_STARTED',
    autoTransition: false,
    onTransition: {
      createTasks: ['COLLECT_DOCUMENTS', 'VERIFY_IDENTITY'],
      sendEmails: ['APPLICATION_STARTED'],
      notifyRoles: ['LOAN_OFFICER', 'BRANCH_MANAGER'],
    },
  },
  'APP_STARTED_TO_COMPLETED': {
    fromStatus: 'APP_STARTED',
    toStatus: 'COMPLETED_APP',
    autoTransition: false,
    requiredConditions: {
      requiresDocuments: true,
    },
    onTransition: {
      createTasks: ['INITIAL_REVIEW', 'CREDIT_CHECK'],
      sendEmails: ['APPLICATION_COMPLETED'],
      notifyRoles: ['LOAN_OFFICER'],
    },
  },
  'COMPLETED_TO_PRE_APPROVED': {
    fromStatus: 'COMPLETED_APP',
    toStatus: 'PRE_APPROVED',
    autoTransition: true,
    requiredConditions: {
      minCreditScore: 620,
      minIncome: 30000,
    },
    onTransition: {
      createTasks: ['APPRAISAL_ORDER', 'TITLE_SEARCH'],
      sendEmails: ['PRE_APPROVAL_GRANTED', 'NEXT_STEPS'],
      notifyRoles: ['BORROWER', 'LOAN_OFFICER'],
    },
  },
  'PRE_APPROVED_TO_PROCESSING': {
    fromStatus: 'PRE_APPROVED',
    toStatus: 'PROCESSING',
    autoTransition: false,
    onTransition: {
      createTasks: ['FULL_UNDERWRITING', 'CONDITION_FULFILLMENT'],
      sendEmails: ['PROCESSING_STARTED'],
      notifyRoles: ['LOAN_OFFICER', 'BORROWER'],
    },
  },
  'PROCESSING_TO_UNDERWRITING': {
    fromStatus: 'PROCESSING',
    toStatus: 'UNDERWRITING',
    autoTransition: false,
    onTransition: {
      createTasks: ['DETAILED_REVIEW', 'APPRAISAL_REVIEW', 'INCOME_VERIFICATION'],
      sendEmails: ['UNDERWRITING_STARTED'],
      notifyRoles: ['UNDERWRITER', 'LOAN_OFFICER'],
    },
  },
  'UNDERWRITING_TO_CLEAR_TO_CLOSE': {
    fromStatus: 'UNDERWRITING',
    toStatus: 'CLEAR_TO_CLOSE',
    autoTransition: true,
    onTransition: {
      createTasks: ['FINAL_WALKTHROUGH', 'CLOSING_DISCLOSURE'],
      sendEmails: ['CLEAR_TO_CLOSE', 'CLOSING_SCHEDULED'],
      notifyRoles: ['BORROWER', 'LOAN_OFFICER', 'TITLE_COMPANY'],
    },
  },
  'CLEAR_TO_CLOSE_TO_CLOSING': {
    fromStatus: 'CLEAR_TO_CLOSE',
    toStatus: 'CLOSING',
    autoTransition: false,
    onTransition: {
      createTasks: ['CLOSING_MEETING', 'FINAL_DOCS_SIGNING'],
      sendEmails: ['CLOSING_REMINDER'],
      notifyRoles: ['BORROWER', 'CLOSING_AGENT'],
    },
  },
  'CLOSING_TO_CLOSED': {
    fromStatus: 'CLOSING',
    toStatus: 'CLOSED',
    autoTransition: true,
    onTransition: {
      createTasks: ['FUND_TRANSFER', 'DEED_RECORDING'],
      sendEmails: ['LOAN_CLOSED', 'CONGRATULATIONS'],
      notifyRoles: ['BORROWER', 'LOAN_OFFICER'],
    },
  },
  'CLOSED_TO_SERVICING': {
    fromStatus: 'CLOSED',
    toStatus: 'SERVICING',
    autoTransition: true,
    onTransition: {
      createTasks: ['SETUP_PAYMENT_SCHEDULE', 'SEND_PAYMENT_COUPON'],
      sendEmails: ['SERVICING_STARTED', 'PAYMENT_INSTRUCTIONS'],
      notifyRoles: ['BORROWER', 'SERVICING_TEAM'],
    },
  },
};

export class WorkflowService {
  /**
   * Check if a status transition is valid
   */
  static canTransition(fromStatus: LoanPrimaryStatus, toStatus: LoanPrimaryStatus): boolean {
    const ruleKey = `${fromStatus}_TO_${toStatus}`;
    return !!workflowRules[ruleKey];
  }

  /**
   * Get workflow rule for a transition
   */
  static getRule(fromStatus: LoanPrimaryStatus, toStatus: LoanPrimaryStatus): WorkflowRule | null {
    const ruleKey = `${fromStatus}_TO_${toStatus}`;
    return workflowRules[ruleKey] || null;
  }

  /**
   * Check if conditions are met for auto-transition
   */
  static async checkAutoTransitionConditions(
    loanId: string,
    rule: WorkflowRule
  ): Promise<boolean> {
    if (!rule.autoTransition) {
      return false;
    }

    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
      include: {
        borrower: true,
        documents: true,
      },
    });

    if (!loan || !loan.borrower) {
      return false;
    }

    // Check minimum credit score
    if (rule.requiredConditions?.minCreditScore) {
      if ((loan.borrower.creditScore || 0) < rule.requiredConditions.minCreditScore) {
        return false;
      }
    }

    // Check minimum income
    if (rule.requiredConditions?.minIncome) {
      if ((loan.borrower.annualIncome || 0) < rule.requiredConditions.minIncome) {
        return false;
      }
    }

    // Check required documents
    if (rule.requiredConditions?.requiresDocuments) {
      const documentCount = await prisma.document.count({
        where: { loanId, status: 'VERIFIED' },
      });
      if (documentCount === 0) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get all available transitions from current status
   */
  static getAvailableTransitions(currentStatus: LoanPrimaryStatus): string[] {
    return Object.keys(workflowRules)
      .filter((key) => key.startsWith(`${currentStatus}_TO_`))
      .map((key) => workflowRules[key].toStatus);
  }

  /**
   * Get automation actions for a transition
   */
  static getAutomationActions(fromStatus: LoanPrimaryStatus, toStatus: LoanPrimaryStatus) {
    const rule = this.getRule(fromStatus, toStatus);
    return rule?.onTransition || null;
  }

  /**
   * Process workflow after status transition
   */
  static async processWorkflowAutomation(
    loanId: string,
    fromStatus: LoanPrimaryStatus,
    toStatus: LoanPrimaryStatus,
    userId: string
  ): Promise<void> {
    const rule = this.getRule(fromStatus, toStatus);
    if (!rule || !rule.onTransition) {
      return;
    }

    if (rule.onTransition.createTasks) {
      for (const taskType of rule.onTransition.createTasks) {
        await prisma.task.create({
          data: {
            loanId,
            title: `${taskType}: Loan #${loanId.substring(0, 8)}`,
            status: 'TODO',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
          },
        });
      }
    }

    const { requiredDocsService } = await import('./requiredDocsService');
    const missingDocs = await requiredDocsService.getMissingRequiredDocs(loanId, toStatus);
    for (const md of missingDocs) {
      await prisma.task.create({
        data: {
          loanId,
          title: `Collect ${md.name.replace(/_/g, ' ')}`,
          status: 'TODO',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        },
      });
    }

    if (rule.onTransition.sendEmails) {
      // Placeholder for email queue integration
    }

    if (rule.onTransition.notifyRoles) {
      // Placeholder for notifications
    }

    // Log workflow event
    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Loan',
        entityId: loanId,
        action: 'WORKFLOW_TRANSITION',
        changes: JSON.stringify({ fromStatus, toStatus, automation: rule.onTransition }),
      },
    });
  }

  /**
   * Get workflow statistics
   */
  static async getWorkflowStats() {
    const loanCounts = await prisma.loan.groupBy({
      by: ['primaryStatus'],
      _count: true,
    });

    const stats: { [key: string]: number } = {};
    loanCounts.forEach((item) => {
      stats[item.primaryStatus] = item._count;
    });

    return stats;
  }

  /**
   * Get pending auto-transitions
   */
  static async getPendingAutoTransitions() {
    const loans = await prisma.loan.findMany({
      where: {
        primaryStatus: { in: ['COMPLETED_APP', 'CLEAR_TO_CLOSE', 'CLOSING', 'CLOSED'] },
      },
      include: {
        borrower: true,
        documents: true,
      },
    });

    const pending = [];
    for (const loan of loans) {
      const transitions = this.getAvailableTransitions(loan.primaryStatus);
      for (const toStatus of transitions) {
        const rule = this.getRule(loan.primaryStatus, toStatus as LoanPrimaryStatus);
        if (rule?.autoTransition) {
          const canTransition = await this.checkAutoTransitionConditions(
            loan.id,
            rule
          );
          if (canTransition) {
            pending.push({
              loanId: loan.id,
              currentStatus: loan.primaryStatus,
              suggestedStatus: toStatus,
              reason: 'Auto-transition conditions met',
            });
          }
        }
      }
    }

    return pending;
  }
}
