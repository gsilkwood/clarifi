import { PrismaClient, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface TaskAutomationType {
  id: string;
  name: string;
  description: string;
  defaultDueInDays: number;
  category: 'application' | 'processing' | 'underwriting' | 'closing' | 'servicing';
}

// 24 Task Automation Types
const taskTypes: { [key: string]: TaskAutomationType } = {
  'COLLECT_DOCUMENTS': {
    id: 'collect_docs',
    name: 'Collect Documents',
    description: 'Collect required documents from borrower',
    defaultDueInDays: 3,
    category: 'application',
  },
  'VERIFY_IDENTITY': {
    id: 'verify_identity',
    name: 'Verify Identity',
    description: 'Verify borrower identity via government ID',
    defaultDueInDays: 1,
    category: 'application',
  },
  'INITIAL_REVIEW': {
    id: 'initial_review',
    name: 'Initial Review',
    description: 'Perform initial review of application',
    defaultDueInDays: 2,
    category: 'application',
  },
  'CREDIT_CHECK': {
    id: 'credit_check',
    name: 'Credit Check',
    description: 'Run credit check and pull credit report',
    defaultDueInDays: 1,
    category: 'application',
  },
  'INCOME_VERIFICATION': {
    id: 'income_verification',
    name: 'Income Verification',
    description: 'Verify borrower income with employer',
    defaultDueInDays: 5,
    category: 'processing',
  },
  'EMPLOYMENT_VERIFICATION': {
    id: 'employment_verification',
    name: 'Employment Verification',
    description: 'Verify current employment status',
    defaultDueInDays: 2,
    category: 'processing',
  },
  'APPRAISAL_ORDER': {
    id: 'appraisal_order',
    name: 'Order Appraisal',
    description: 'Order property appraisal',
    defaultDueInDays: 1,
    category: 'processing',
  },
  'TITLE_SEARCH': {
    id: 'title_search',
    name: 'Title Search',
    description: 'Conduct title search on property',
    defaultDueInDays: 3,
    category: 'processing',
  },
  'FULL_UNDERWRITING': {
    id: 'full_underwriting',
    name: 'Full Underwriting',
    description: 'Perform full underwriting review',
    defaultDueInDays: 7,
    category: 'underwriting',
  },
  'CONDITION_FULFILLMENT': {
    id: 'condition_fulfillment',
    name: 'Condition Fulfillment',
    description: 'Manage underwriting conditions',
    defaultDueInDays: 5,
    category: 'underwriting',
  },
  'DETAILED_REVIEW': {
    id: 'detailed_review',
    name: 'Detailed Review',
    description: 'Perform detailed financial review',
    defaultDueInDays: 3,
    category: 'underwriting',
  },
  'APPRAISAL_REVIEW': {
    id: 'appraisal_review',
    name: 'Appraisal Review',
    description: 'Review property appraisal report',
    defaultDueInDays: 2,
    category: 'underwriting',
  },
  'FINAL_WALKTHROUGH': {
    id: 'final_walkthrough',
    name: 'Final Walkthrough',
    description: 'Conduct final property walkthrough',
    defaultDueInDays: 1,
    category: 'closing',
  },
  'CLOSING_DISCLOSURE': {
    id: 'closing_disclosure',
    name: 'Prepare Closing Disclosure',
    description: 'Prepare and send closing disclosure',
    defaultDueInDays: 3,
    category: 'closing',
  },
  'CLOSING_MEETING': {
    id: 'closing_meeting',
    name: 'Coordinate Closing Meeting',
    description: 'Schedule and coordinate closing meeting',
    defaultDueInDays: 2,
    category: 'closing',
  },
  'FINAL_DOCS_SIGNING': {
    id: 'final_docs_signing',
    name: 'Final Document Signing',
    description: 'Ensure all final documents are signed',
    defaultDueInDays: 1,
    category: 'closing',
  },
  'FUND_TRANSFER': {
    id: 'fund_transfer',
    name: 'Fund Transfer',
    description: 'Execute loan fund transfer',
    defaultDueInDays: 1,
    category: 'closing',
  },
  'DEED_RECORDING': {
    id: 'deed_recording',
    name: 'Deed Recording',
    description: 'Record deed with county',
    defaultDueInDays: 5,
    category: 'closing',
  },
  'SETUP_PAYMENT_SCHEDULE': {
    id: 'setup_payment',
    name: 'Setup Payment Schedule',
    description: 'Setup loan payment schedule',
    defaultDueInDays: 1,
    category: 'servicing',
  },
  'SEND_PAYMENT_COUPON': {
    id: 'send_coupon',
    name: 'Send Payment Coupon',
    description: 'Send payment coupon to borrower',
    defaultDueInDays: 1,
    category: 'servicing',
  },
  'FIRST_PAYMENT_FOLLOW_UP': {
    id: 'first_payment_followup',
    name: 'First Payment Follow-up',
    description: 'Follow up on first payment',
    defaultDueInDays: 35,
    category: 'servicing',
  },
  'QUARTERLY_REVIEW': {
    id: 'quarterly_review',
    name: 'Quarterly Account Review',
    description: 'Review account quarterly',
    defaultDueInDays: 90,
    category: 'servicing',
  },
  'ANNUAL_REVIEW': {
    id: 'annual_review',
    name: 'Annual Account Review',
    description: 'Review account annually',
    defaultDueInDays: 365,
    category: 'servicing',
  },
  'DELINQUENCY_FOLLOW_UP': {
    id: 'delinquency_followup',
    name: 'Delinquency Follow-up',
    description: 'Follow up on late or delinquent payments',
    defaultDueInDays: 1,
    category: 'servicing',
  },
};

export class TaskAutomationService {
  /**
   * Create automated tasks for a loan
   */
  static async createAutomatedTasks(
    loanId: string,
    taskTypeIds: string[],
    userId: string,
    assignToId?: string
  ): Promise<void> {
    const tasks = taskTypeIds.map((typeId) => {
      const taskType = taskTypes[typeId];
      if (!taskType) {
        throw new Error(`Unknown task type: ${typeId}`);
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + taskType.defaultDueInDays);

      return {
        loanId,
        title: taskType.name,
        description: taskType.description,
        status: 'TODO' as TaskStatus,
        dueDate,
        assignedToId: assignToId,
        createdBy: userId,
      };
    });

    await prisma.task.createMany({ data: tasks });
  }

  /**
   * Get all task types
   */
  static getTaskTypes() {
    return Object.values(taskTypes).map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      defaultDueInDays: t.defaultDueInDays,
    }));
  }

  /**
   * Get tasks by category
   */
  static getTasksByCategory(category: string) {
    return Object.values(taskTypes)
      .filter((t) => t.category === category)
      .map((t) => ({ id: t.id, name: t.name }));
  }

  /**
   * Get overdue tasks
   */
  static async getOverdueTasks() {
    const now = new Date();
    return prisma.task.findMany({
      where: {
        dueDate: { lt: now },
        status: { not: 'COMPLETED' },
      },
      include: {
        loan: true,
      },
    });
  }

  /**
   * Get tasks due soon (next 7 days)
   */
  static async getUpcomingTasks() {
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return prisma.task.findMany({
      where: {
        dueDate: { gte: now, lte: sevenDaysLater },
        status: { not: 'COMPLETED' },
      },
      include: {
        loan: true,
      },
    });
  }

  /**
   * Get task statistics
   */
  static async getTaskStats() {
    const stats = await prisma.task.groupBy({
      by: ['status'],
      _count: true,
    });

    return stats.reduce(
      (acc, stat) => {
        acc[stat.status] = stat._count;
        return acc;
      },
      {} as { [key: string]: number }
    );
  }
}
