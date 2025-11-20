import { PrismaClient, UserRole, LoanType, LoanPrimaryStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.rolePermission.deleteMany({});
  await prisma.permission.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.loanSubStatus.deleteMany({});
  await prisma.loanStatus.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.documentType.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.loan.deleteMany({});
  await prisma.borrower.deleteMany({});
  await prisma.loanProgram.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.systemConfig.deleteMany({});

  // Hash passwords
  const adminPassword = await bcrypt.hash('admin123', 12);
  const loanOfficerPassword = await bcrypt.hash('loan123', 12);
  const borrowerPassword = await bcrypt.hash('borrower123', 12);

  // Create users
  console.log('Creating demo users...');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@clarifi.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const branchManagerUser = await prisma.user.create({
    data: {
      email: 'branch1@clarifi.com',
      password: await bcrypt.hash('branch123', 12),
      firstName: 'Branch',
      lastName: 'Manager',
      role: UserRole.BRANCH_MANAGER,
      isActive: true,
    },
  });

  const loanOfficerUser = await prisma.user.create({
    data: {
      email: 'sarah.johnson@clarifi.com',
      password: loanOfficerPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: UserRole.LOAN_OFFICER,
      isActive: true,
    },
  });

  const brokerUser = await prisma.user.create({
    data: {
      email: 'broker1@clarifi.com',
      password: await bcrypt.hash('broker123', 12),
      firstName: 'Broker',
      lastName: 'Partner',
      role: UserRole.BROKER,
      isActive: true,
    },
  });

  const borrowerUser = await prisma.user.create({
    data: {
      email: 'john.smith@clarifi.com',
      password: borrowerPassword,
      firstName: 'John',
      lastName: 'Smith',
      role: UserRole.BORROWER,
      isActive: true,
    },
  });

  console.log('✓ Created 5 demo users\n');

  // Create borrower profiles
  console.log('Creating borrower profiles...');
  const borrower1 = await prisma.borrower.create({
    data: {
      userId: borrowerUser.id,
      companyName: 'Smith Consulting LLC',
      creditScore: 750,
      annualIncome: 150000,
      status: 'ACTIVE',
    },
  });

  const borrower2 = await prisma.borrower.create({
    data: {
      userId: brokerUser.id,
      companyName: 'Broker Investments Inc',
      creditScore: 780,
      annualIncome: 250000,
      status: 'ACTIVE',
    },
  });

  console.log('✓ Created borrower profiles\n');

  // Create loan statuses
  console.log('Creating loan statuses...');
  const loanStatuses = [
    { name: LoanPrimaryStatus.LEAD, displayOrder: 1, isTerminal: false },
    { name: LoanPrimaryStatus.APP_STARTED, displayOrder: 2, isTerminal: false },
    { name: LoanPrimaryStatus.COMPLETED_APP, displayOrder: 3, isTerminal: false },
    { name: LoanPrimaryStatus.PRE_APPROVED, displayOrder: 4, isTerminal: false },
    { name: LoanPrimaryStatus.PROCESSING, displayOrder: 5, isTerminal: false },
    { name: LoanPrimaryStatus.UNDERWRITING, displayOrder: 6, isTerminal: false },
    { name: LoanPrimaryStatus.CLEAR_TO_CLOSE, displayOrder: 7, isTerminal: false },
    { name: LoanPrimaryStatus.CLOSING, displayOrder: 8, isTerminal: false },
    { name: LoanPrimaryStatus.CLOSED, displayOrder: 9, isTerminal: true },
    { name: LoanPrimaryStatus.SERVICING, displayOrder: 10, isTerminal: false },
    { name: LoanPrimaryStatus.ARCHIVED, displayOrder: 11, isTerminal: true },
  ];

  const createdStatuses = [];
  for (const status of loanStatuses) {
    const created = await prisma.loanStatus.create({
      data: status,
    });
    createdStatuses.push(created);
  }

  console.log('✓ Created 11 loan statuses\n');

  // Create loan programs
  console.log('Creating loan programs (32 total)...');

  const realEstateLoanPrograms = [
    { name: 'FHA Loans', minAmount: 50000, maxAmount: 500000, defaultRate: 3.5 },
    { name: 'Conventional Mortgage', minAmount: 100000, maxAmount: 1000000, defaultRate: 4.0 },
    { name: 'VA Loans', minAmount: 75000, maxAmount: 800000, defaultRate: 3.2 },
    { name: 'USDA Loans', minAmount: 50000, maxAmount: 600000, defaultRate: 3.8 },
    { name: 'Jumbo Loans', minAmount: 500000, maxAmount: 5000000, defaultRate: 4.5 },
    { name: 'Fixed-Rate 15-Year', minAmount: 100000, maxAmount: 800000, defaultRate: 3.3 },
    { name: 'Fixed-Rate 30-Year', minAmount: 100000, maxAmount: 800000, defaultRate: 4.0 },
    { name: 'ARM 5/1', minAmount: 100000, maxAmount: 800000, defaultRate: 3.5 },
    { name: 'Construction Loan', minAmount: 150000, maxAmount: 2000000, defaultRate: 5.0 },
    { name: 'Home Equity Line', minAmount: 25000, maxAmount: 500000, defaultRate: 5.5 },
    { name: 'Reverse Mortgage', minAmount: 50000, maxAmount: 1000000, defaultRate: 4.8 },
    { name: 'Bridge Loan', minAmount: 50000, maxAmount: 1000000, defaultRate: 6.0 },
    { name: 'Manufactured Home Loan', minAmount: 30000, maxAmount: 300000, defaultRate: 5.2 },
    { name: 'Investment Property Loan', minAmount: 100000, maxAmount: 2000000, defaultRate: 5.5 },
    { name: 'Vacation Home Loan', minAmount: 150000, maxAmount: 2000000, defaultRate: 4.5 },
    { name: 'Primary Residence Refinance', minAmount: 75000, maxAmount: 1000000, defaultRate: 4.0 },
    { name: 'Cash-Out Refinance', minAmount: 50000, maxAmount: 500000, defaultRate: 4.5 },
    { name: 'Rate and Term Refinance', minAmount: 50000, maxAmount: 500000, defaultRate: 3.9 },
    { name: 'FHA Streamline Refinance', minAmount: 50000, maxAmount: 500000, defaultRate: 3.6 },
  ];

  const businessLoanPrograms = [
    { name: 'SBA 7(a) Loan', minAmount: 25000, maxAmount: 5000000, defaultRate: 6.5 },
    { name: 'SBA Microloan', minAmount: 500, maxAmount: 50000, defaultRate: 7.0 },
    { name: 'SBA CDC/504 Loan', minAmount: 50000, maxAmount: 10000000, defaultRate: 6.0 },
    { name: 'Term Loan', minAmount: 10000, maxAmount: 500000, defaultRate: 7.5 },
    { name: 'Business Line of Credit', minAmount: 5000, maxAmount: 250000, defaultRate: 8.0 },
    { name: 'Equipment Financing', minAmount: 10000, maxAmount: 1000000, defaultRate: 7.0 },
    { name: 'Invoice Factoring', minAmount: 5000, maxAmount: 500000, defaultRate: 6.0 },
    { name: 'Working Capital Loan', minAmount: 10000, maxAmount: 500000, defaultRate: 7.5 },
    { name: 'Commercial Real Estate Loan', minAmount: 100000, maxAmount: 5000000, defaultRate: 6.5 },
    { name: 'Merchant Cash Advance', minAmount: 5000, maxAmount: 250000, defaultRate: 8.5 },
    { name: 'Construction Business Loan', minAmount: 50000, maxAmount: 2000000, defaultRate: 7.0 },
    { name: 'Franchise Business Loan', minAmount: 25000, maxAmount: 1000000, defaultRate: 6.8 },
    { name: 'Startup Business Loan', minAmount: 10000, maxAmount: 250000, defaultRate: 8.0 },
  ];

  const allPrograms = [...realEstateLoanPrograms, ...businessLoanPrograms];

  for (let i = 0; i < allPrograms.length; i++) {
    const program = allPrograms[i];
    const type = i < 19 ? LoanType.REAL_ESTATE : LoanType.BUSINESS;

    await prisma.loanProgram.create({
      data: {
        name: program.name,
        type,
        minAmount: program.minAmount,
        maxAmount: program.maxAmount,
        defaultRate: program.defaultRate,
        isActive: true,
      },
    });
  }

  console.log('✓ Created 32 loan programs (19 real estate, 13 business)\n');

  // Get loan programs
  const loanPrograms = await prisma.loanProgram.findMany();

  // Create sample loans
  console.log('Creating sample loans...');
  await prisma.loan.create({
    data: {
      borrowerId: borrower1.id,
      loanProgramId: loanPrograms[1].id,
      loanOfficerId: loanOfficerUser.id,
      primaryStatus: LoanPrimaryStatus.PRE_APPROVED,
      amount: 300000,
      rate: 4.0,
      term: 360,
      purpose: 'Home purchase',
    },
  });

  await prisma.loan.create({
    data: {
      borrowerId: borrower2.id,
      loanProgramId: loanPrograms[20].id,
      loanOfficerId: loanOfficerUser.id,
      primaryStatus: LoanPrimaryStatus.APP_STARTED,
      amount: 150000,
      rate: 6.5,
      term: 60,
      purpose: 'Equipment purchase',
    },
  });

  console.log('✓ Created sample loans\n');

  // Create document types
  console.log('Creating document types (27 total)...');
  const documentTypes = [
    'Government ID',
    'Passport',
    'Tax Return (Personal)',
    'Tax Return (Business)',
    'W2 Form',
    '1099 Form',
    'Pay Stub',
    'Bank Statement',
    'Credit Report',
    'Proof of Employment',
    'Offer Letter',
    'Marriage Certificate',
    'Divorce Decree',
    'Birth Certificate',
    'Mortgage Statement',
    'Property Appraisal',
    'Home Insurance',
    'Title Deed',
    'Utility Bill',
    'Lease Agreement',
    'Business License',
    'Business Bank Statement',
    'Financial Statements',
    'Articles of Incorporation',
    'PPA/Lease Agreement',
    'Equipment List',
    'Insurance Certificate',
  ];

  for (const docType of documentTypes) {
    await prisma.documentType.create({
      data: {
        name: docType,
        isRequired: docType === 'Government ID' || docType === 'Tax Return (Personal)',
      },
    });
  }

  console.log('✓ Created 27 document types\n');

  // Create system config
  console.log('Creating system configuration...');
  await prisma.systemConfig.create({
    data: {
      key: 'app_version',
      value: '1.0.0',
      description: 'Application version',
    },
  });

  await prisma.systemConfig.create({
    data: {
      key: 'max_loan_amount',
      value: '5000000',
      description: 'Maximum loan amount allowed',
    },
  });

  await prisma.systemConfig.create({
    data: {
      key: 'min_credit_score',
      value: '600',
      description: 'Minimum credit score for approval',
    },
  });

  console.log('✓ Created system configuration\n');

  console.log('✅ Database seed completed successfully!\n');

  console.log('Demo Credentials:');
  console.log('  Admin: admin@clarifi.com / admin123');
  console.log('  Branch Manager: branch1@clarifi.com / branch123');
  console.log('  Loan Officer: sarah.johnson@clarifi.com / loan123');
  console.log('  Broker: broker1@clarifi.com / broker123');
  console.log('  Borrower: john.smith@clarifi.com / borrower123\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
