import { Response } from 'express';
import { AuthRequest } from '../types';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const reportsController = {
  pipeline: async (_req: AuthRequest, res: Response): Promise<void> => {
    const counts = await prisma.loan.groupBy({ by: ['primaryStatus'], _count: true });
    const data: { [key: string]: number } = {};
    counts.forEach((c) => { data[c.primaryStatus] = c._count; });
    res.status(200).json({ data });
    return;
  },
};