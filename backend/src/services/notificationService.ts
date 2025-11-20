import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export type NotificationType = 'info' | 'warning' | 'success' | 'error';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: Date;
}

export class NotificationService {
  /**
   * Create notification for user
   */
  static async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    relatedEntityId?: string
  ): Promise<Notification> {
    // TODO: In production, implement with database or cache (Redis)
    await prisma.commsMessage.create({
      data: {
        channel: 'internal',
        direction: 'out',
        toRef: userId,
        subject: title,
        body: message,
        status: 'queued',
        relatedLoanId: relatedEntityId || null,
      },
    });
    return {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId,
      type,
      title,
      message,
      relatedEntityId,
      isRead: false,
      createdAt: new Date(),
    };
  }

  /**
   * Notify team of loan event
   */
  static async notifyTeam(
    roles: string[],
    type: NotificationType,
    title: string,
    message: string,
    loanId: string
  ): Promise<void> {
    const users = await prisma.user.findMany({
      where: {
        role: { in: roles as any },
        isActive: true,
      },
    });

    for (const user of users) {
      await this.createNotification(user.id, type, title, message, loanId);
    }

    return;
  }

  /**
   * Notify borrower
   */
  static async notifyBorrower(
    borrowerId: string,
    type: NotificationType,
    title: string,
    message: string,
    loanId: string
  ): Promise<void> {
    const borrower = await prisma.borrower.findUnique({
      where: { id: borrowerId },
      include: { user: true },
    });

    if (borrower?.user) {
      await this.createNotification(borrower.user.id, type, title, message, loanId);
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    console.log(`[Notification] Marked as read: ${notificationId}`);
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount(_userId: string): Promise<number> {
    return 0;
  }

  /**
   * Broadcast workflow transition notification
   */
  static async broadcastWorkflowTransition(
    loanId: string,
    borrowerId: string,
    oldStatus: string,
    newStatus: string
  ): Promise<void> {
    // Notify borrower
    await this.notifyBorrower(
      borrowerId,
      'info',
      'Loan Status Updated',
      `Your loan status has been updated to ${newStatus}`,
      loanId
    );

    // Notify team
    await this.notifyTeam(
      ['LOAN_OFFICER', 'BRANCH_MANAGER', 'ADMIN'],
      'info',
      'Workflow Transition',
      `Loan transitioned from ${oldStatus} to ${newStatus}`,
      loanId
    );
  }
}
