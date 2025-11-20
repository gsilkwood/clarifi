import { PrismaClient, LoanPrimaryStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const requiredDocsService = {
  getRequiredDocNamesForStatus: (toStatus: LoanPrimaryStatus): string[] => {
    const map: { [k in LoanPrimaryStatus]?: string[] } = {
      APP_STARTED: ['loan_application', 'id_verification'],
      COMPLETED_APP: ['credit_report'],
      PROCESSING: ['income_verification', 'asset_verification'],
      UNDERWRITING: ['appraisal', 'title'],
      CLEAR_TO_CLOSE: ['final_disclosures'],
    };
    return map[toStatus] || [];
  },
  getMissingRequiredDocs: async (loanId: string, toStatus: LoanPrimaryStatus) => {
    const names = requiredDocsService.getRequiredDocNamesForStatus(toStatus);
    const types = await prisma.documentType.findMany({ where: { name: { in: names } } });
    const missing: { id: string; name: string }[] = [];
    for (const t of types) {
      const count = await prisma.document.count({ where: { loanId, documentType: t.id, status: 'VERIFIED' } });
      if (count === 0) missing.push({ id: t.id, name: t.name });
    }
    return missing;
  },
};