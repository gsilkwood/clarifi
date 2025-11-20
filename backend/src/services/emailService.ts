// Email service with 26 automation templates
// In production, integrate with SendGrid, AWS SES, or similar

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  template: (data: any) => string;
  recipients: (data: any) => string[];
}

const emailTemplates: { [key: string]: EmailTemplate } = {
  // Application Status Emails (8 templates)
  'APPLICATION_STARTED': {
    id: 'app_started',
    name: 'Application Started',
    subject: 'Your Loan Application Has Started',
    template: (data) => `
      <h1>Application Started</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your loan application for $${data.amount.toLocaleString()} has been started.</p>
      <p>Next steps: Please upload required documents.</p>
      <p>Loan Officer: ${data.loanOfficerName}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'APPLICATION_COMPLETED': {
    id: 'app_completed',
    name: 'Application Completed',
    subject: 'Application Complete - Under Review',
    template: (data) => `
      <h1>Application Completed</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Thank you for completing your loan application. We are now reviewing your submission.</p>
      <p>Expected review time: 3-5 business days</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'PRE_APPROVAL_GRANTED': {
    id: 'pre_approval',
    name: 'Pre-Approval Granted',
    subject: 'Congratulations! Pre-Approval Decision',
    template: (data) => `
      <h1>Pre-Approval Granted!</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>We are pleased to inform you that your application has been pre-approved.</p>
      <p>Pre-Approved Amount: $${data.amount.toLocaleString()}</p>
      <p>Interest Rate: ${data.rate}%</p>
      <p>Next steps: Schedule appraisal and property inspections.</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
  'PRE_APPROVAL_DENIED': {
    id: 'pre_approval_denied',
    name: 'Application Not Approved',
    subject: 'Update on Your Loan Application',
    template: (data) => `
      <h1>Application Update</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Thank you for your application. Unfortunately, we are unable to approve at this time.</p>
      <p>Reason: ${data.reason}</p>
      <p>Please contact us to discuss alternative options.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'PROCESSING_STARTED': {
    id: 'processing_started',
    name: 'Loan Processing Started',
    subject: 'Your Loan is Now in Processing',
    template: (data) => `
      <h1>Processing Started</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your loan has entered the processing phase.</p>
      <p>We will be ordering the appraisal and conducting title search.</p>
      <p>Estimated processing time: 7-10 business days</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
  'UNDERWRITING_STARTED': {
    id: 'underwriting_started',
    name: 'Underwriting Review Started',
    subject: 'Your Loan is Under Underwriting Review',
    template: (data) => `
      <h1>Underwriting Review Started</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your application has been sent to our underwriting team for detailed review.</p>
      <p>We may request additional documentation during this process.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'CLEAR_TO_CLOSE': {
    id: 'clear_to_close',
    name: 'Clear to Close',
    subject: 'Cleared to Close! Closing Scheduled',
    template: (data) => `
      <h1>Clear to Close!</h1>
      <p>Congratulations, ${data.borrowerName}!</p>
      <p>Your loan has been cleared to close.</p>
      <p>Closing Date: ${data.closingDate}</p>
      <p>Closing Time: ${data.closingTime}</p>
      <p>Closing Location: ${data.closingLocation}</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
  'LOAN_CLOSED': {
    id: 'loan_closed',
    name: 'Loan Successfully Closed',
    subject: 'Congratulations! Your Loan Has Closed',
    template: (data) => `
      <h1>Loan Successfully Closed</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>We are delighted to confirm that your loan has been successfully closed.</p>
      <p>Loan Number: ${data.loanNumber}</p>
      <p>Monthly Payment: $${data.monthlyPayment.toFixed(2)}</p>
      <p>First Payment Due: ${data.firstPaymentDate}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },

  // Notification Emails (8 templates)
  'NEXT_STEPS': {
    id: 'next_steps',
    name: 'What to Expect Next',
    subject: 'Next Steps in Your Loan Process',
    template: (data) => `
      <h1>What to Expect Next</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Here is what to expect in the coming days:</p>
      <ul>
        ${data.steps.map((step: string) => `<li>${step}</li>`).join('')}
      </ul>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'DOCUMENT_REQUEST': {
    id: 'document_request',
    name: 'Additional Documents Requested',
    subject: 'Additional Documents Needed',
    template: (data) => `
      <h1>Additional Documents Requested</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>We need the following documents to proceed with your application:</p>
      <ul>
        ${data.documents.map((doc: string) => `<li>${doc}</li>`).join('')}
      </ul>
      <p>Please upload by: ${data.dueDate}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'PAYMENT_INSTRUCTIONS': {
    id: 'payment_instructions',
    name: 'Payment Instructions',
    subject: 'How to Make Your Loan Payments',
    template: (data) => `
      <h1>Payment Instructions</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Here is how to make your monthly loan payments:</p>
      <p><strong>Online:</strong> ${data.paymentPortal}</p>
      <p><strong>By Mail:</strong> Send check to ${data.paymentAddress}</p>
      <p><strong>Auto-Pay:</strong> Set up at ${data.autoPayLink}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'RATE_LOCK_EXPIRING': {
    id: 'rate_lock_expiring',
    name: 'Rate Lock Expiring Soon',
    subject: 'Important: Your Rate Lock Expires Soon',
    template: (data) => `
      <h1>Rate Lock Expiring</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your interest rate lock expires on ${data.expiryDate}.</p>
      <p>Current Rate: ${data.rate}%</p>
      <p>Please contact us to extend or confirm your rate.</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
  'CLOSING_REMINDER': {
    id: 'closing_reminder',
    name: 'Closing Appointment Reminder',
    subject: 'Reminder: Your Closing is Tomorrow',
    template: (data) => `
      <h1>Closing Reminder</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>This is a reminder that your closing is scheduled for:</p>
      <p><strong>Date:</strong> ${data.closingDate}</p>
      <p><strong>Time:</strong> ${data.closingTime}</p>
      <p><strong>Location:</strong> ${data.closingLocation}</p>
      <p>Please bring your ID and be prepared to sign documents.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'CONDITION_FULFILLED': {
    id: 'condition_fulfilled',
    name: 'Loan Condition Fulfilled',
    subject: 'Thank You! Condition Received and Approved',
    template: (data) => `
      <h1>Condition Fulfilled</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Thank you for submitting the requested documentation.</p>
      <p>We have reviewed and approved: ${data.conditionName}</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
  'APPRAISAL_SCHEDULED': {
    id: 'appraisal_scheduled',
    name: 'Appraisal Scheduled',
    subject: 'Your Property Appraisal Has Been Scheduled',
    template: (data) => `
      <h1>Appraisal Scheduled</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your property appraisal has been scheduled.</p>
      <p><strong>Appraiser:</strong> ${data.appraiserName}</p>
      <p><strong>Date:</strong> ${data.appraisalDate}</p>
      <p><strong>Time Window:</strong> ${data.timeWindow}</p>
      <p>Please ensure the property is accessible.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },

  // Administrative/Follow-up Emails (10 templates)
  'LOAN_OFFICER_ASSIGNMENT': {
    id: 'loan_officer_assignment',
    name: 'Loan Officer Assignment',
    subject: 'Your Assigned Loan Officer',
    template: (data) => `
      <h1>Meet Your Loan Officer</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your loan has been assigned to ${data.loanOfficerName}.</p>
      <p>Contact: ${data.loanOfficerPhone}</p>
      <p>Email: ${data.loanOfficerEmail}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'VERIFICATION_REQUIRED': {
    id: 'verification_required',
    name: 'Verification Required',
    subject: 'We Need to Verify Your Information',
    template: (data) => `
      <h1>Verification Required</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>As part of our standard process, we need to verify:</p>
      <ul>
        ${data.verifications.map((v: string) => `<li>${v}</li>`).join('')}
      </ul>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'LOAN_UPDATE': {
    id: 'loan_update',
    name: 'Loan Status Update',
    subject: 'Status Update on Your Loan Application',
    template: (data) => `
      <h1>Loan Status Update</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>${data.updateMessage}</p>
      <p>Next Step: ${data.nextStep}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'WELCOME': {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to ClariFi Lending',
    template: (data) => `
      <h1>Welcome to ClariFi</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Thank you for choosing ClariFi for your lending needs.</p>
      <p>We are committed to making your experience smooth and transparent.</p>
      <p>Your Loan Officer will contact you within 24 hours.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'CONGRATULATIONS': {
    id: 'congratulations',
    name: 'Congratulations Message',
    subject: 'Congratulations on Your New Loan!',
    template: (data) => `
      <h1>Congratulations!</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Welcome to the ClariFi family!</p>
      <p>We look forward to serving you for years to come.</p>
      <p>If you have any questions, please don't hesitate to reach out.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'TEAM_NOTIFICATION': {
    id: 'team_notification',
    name: 'Internal Team Notification',
    subject: 'New Loan Assigned',
    template: (data) => `
      <h1>New Loan Alert</h1>
      <p>New Loan: ${data.loanNumber}</p>
      <p>Borrower: ${data.borrowerName}</p>
      <p>Amount: $${data.amount.toLocaleString()}</p>
      <p>Type: ${data.loanType}</p>
    `,
    recipients: (data) => data.teamEmails,
  },
  'RATE_CHANGE_NOTIFICATION': {
    id: 'rate_change',
    name: 'Interest Rate Change',
    subject: 'Important: Interest Rate Update',
    template: (data) => `
      <h1>Rate Update</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your interest rate has changed.</p>
      <p>Previous: ${data.previousRate}%</p>
      <p>New: ${data.newRate}%</p>
      <p>Effective: ${data.effectiveDate}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'LATE_PAYMENT_REMINDER': {
    id: 'late_payment',
    name: 'Late Payment Reminder',
    subject: 'Payment Reminder - Your Payment is Due',
    template: (data) => `
      <h1>Payment Reminder</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Your payment is due on ${data.dueDate}.</p>
      <p>Amount Due: $${data.amountDue.toFixed(2)}</p>
      <p>Please make your payment to avoid late fees.</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'SERVICING_STARTED': {
    id: 'servicing_started',
    name: 'Loan Servicing Started',
    subject: 'Your Loan is Now in Servicing',
    template: (data) => `
      <h1>Loan Servicing Started</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Congratulations! Your loan is now in the servicing phase.</p>
      <p>Your loan is being transferred to our servicing department.</p>
      <p>Payment Processing: ${data.paymentProcessor}</p>
    `,
    recipients: (data) => [data.borrowerEmail],
  },
  'REFINANCE_OPPORTUNITY': {
    id: 'refinance_opportunity',
    name: 'Refinance Opportunity',
    subject: 'New Refinance Opportunity for You',
    template: (data) => `
      <h1>Refinance Opportunity</h1>
      <p>Dear ${data.borrowerName},</p>
      <p>Based on current market rates, you may be eligible to refinance.</p>
      <p>Estimated Savings: ${data.estimatedSavings}% off current rate</p>
      <p>Let's discuss if refinancing makes sense for you.</p>
    `,
    recipients: (data) => [data.borrowerEmail, data.loanOfficerEmail],
  },
};

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EmailService {
  /**
   * Get email template by ID
   */
  static getTemplate(templateId: string): EmailTemplate | null {
    return emailTemplates[templateId] || null;
  }

  /**
   * Queue email for sending
   * In production, this would integrate with SendGrid, AWS SES, etc.
   */
  static async queueEmail(
    templateId: string,
    data: any,
    _priority: 'high' | 'normal' | 'low' = 'normal'
  ): Promise<{ success: boolean; queueId?: string; error?: string }> {
    const template = this.getTemplate(templateId);
    if (!template) {
      return { success: false, error: 'Template not found' };
    }

    try {
      const recipients = template.recipients(data);
      const subject = template.subject;
      const htmlBody = template.template(data);
      for (const to of recipients) {
        await prisma.commsMessage.create({
          data: {
            channel: 'email',
            direction: 'out',
            toRef: to,
            subject,
            body: htmlBody,
            status: 'queued',
            relatedLoanId: data.loanId || null,
          },
        });
      }
      const queueId = `email_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      return { success: true, queueId };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * Send email immediately (for urgent cases)
   */
  static async sendEmailNow(
    templateId: string,
    data: any
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.queueEmail(templateId, data, 'high');
  }

  /**
   * Get all available templates
   */
  static getAvailableTemplates() {
    return Object.values(emailTemplates).map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subject,
    }));
  }
}
