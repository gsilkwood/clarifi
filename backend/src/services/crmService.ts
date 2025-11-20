import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

interface ListLeadsParams {
  skip?: number;
  take?: number;
  status?: string;
  ownerId?: string;
  search?: string;
}

interface CreateLeadData {
  source?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: string;
  leadScore?: number;
  ownerId?: string;
  attributes?: Record<string, unknown>;
}

export const crmService = {
  listLeads: async (params: ListLeadsParams) => {
    const { skip = 0, take = 20, status, ownerId, search } = params;

    const where: Prisma.CrmLeadWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (ownerId) {
      where.ownerId = ownerId;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }

    const [leads, total] = await Promise.all([
      prisma.crmLead.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
      prisma.crmLead.count({ where }),
    ]);

    return { leads, total, page: Math.floor(skip / take) + 1, pageSize: take };
  },

  createLead: async (data: CreateLeadData) => {
    const { email, phone } = data;

    if (email || phone) {
      const existingLead = await prisma.crmLead.findFirst({
        where: {
          OR: [email ? { email } : { phone }, phone ? { phone } : { email }].filter(Boolean),
        },
      });

      if (existingLead) {
        const error = new Error('Lead already exists') as Error & { code: string };
        error.code = 'DUPLICATE_LEAD';
        throw error;
      }
    }

    const leadScore = calculateLeadScore(data);

    const lead = await prisma.crmLead.create({
      data: {
        ...data,
        leadScore,
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return lead;
  },

  getLeadById: async (id: string) => {
    const lead = await prisma.crmLead.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        contacts: true,
        messages: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return lead;
  },

  updateLead: async (id: string, updates: Partial<CreateLeadData>) => {
    const existingLead = await prisma.crmLead.findUnique({ where: { id } });

    if (!existingLead) {
      return null;
    }

    if (updates.email || updates.phone) {
      const duplicateLead = await prisma.crmLead.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                updates.email ? { email: updates.email } : {},
                updates.phone ? { phone: updates.phone } : {},
              ].filter((obj) => Object.keys(obj).length > 0),
            },
          ],
        },
      });

      if (duplicateLead) {
        const error = new Error('Lead already exists') as Error & { code: string };
        error.code = 'DUPLICATE_LEAD';
        throw error;
      }
    }

    const updatedData = { ...updates };

    if (
      updates.source !== undefined ||
      updates.firstName !== undefined ||
      updates.lastName !== undefined ||
      updates.email !== undefined ||
      updates.phone !== undefined
    ) {
      const leadDataForScore = { ...existingLead, ...updates };
      updatedData.leadScore = calculateLeadScore(leadDataForScore as CreateLeadData);
    }

    const lead = await prisma.crmLead.update({
      where: { id },
      data: updatedData,
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return lead;
  },
};

function calculateLeadScore(data: CreateLeadData): number {
  let score = 0;

  if (data.email) score += 20;
  if (data.phone) score += 20;

  if (data.firstName && data.lastName) {
    score += 15;
  } else if (data.firstName || data.lastName) {
    score += 8;
  }

  const sourceScores: Record<string, number> = {
    referral: 30,
    organic: 25,
    paid_ad: 20,
    social: 15,
    direct: 10,
    other: 5,
  };
  score += sourceScores[data.source || 'other'] || 5;

  const attributes = data.attributes || {};
  if (typeof attributes === 'object') {
    if ('loanAmount' in attributes && typeof attributes.loanAmount === 'number') {
      if (attributes.loanAmount > 500000) score += 15;
      else if (attributes.loanAmount > 250000) score += 10;
      else if (attributes.loanAmount > 100000) score += 5;
    }

    if ('timeline' in attributes && attributes.timeline === 'urgent') {
      score += 10;
    }
  }

  return Math.min(score, 100);
}