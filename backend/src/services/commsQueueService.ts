import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const commsQueueService = {
  processEmailQueue: async (limit = 50) => {
    const items = await prisma.commsMessage.findMany({ where: { channel: 'email', status: 'queued' }, take: limit });
    for (const m of items) {
      await prisma.commsMessage.update({ where: { id: m.id }, data: { status: 'sent' } });
      await prisma.auditLog.create({ data: { entityType: 'Comms', entityId: m.id, action: 'EMAIL_SENT' } });
    }
  },
  processInternalQueue: async (limit = 50) => {
    const items = await prisma.commsMessage.findMany({ where: { channel: 'internal', status: 'queued' }, take: limit });
    for (const m of items) {
      await prisma.commsMessage.update({ where: { id: m.id }, data: { status: 'delivered' } });
      await prisma.auditLog.create({ data: { entityType: 'Comms', entityId: m.id, action: 'INTERNAL_DELIVERED' } });
    }
  },
  processAll: async () => {
    await commsQueueService.processEmailQueue();
    await commsQueueService.processInternalQueue();
  },
};