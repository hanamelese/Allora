import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

type Db = Prisma.TransactionClient | typeof prisma;

/** Records an action. Never pass content (narratives, payloads) here. */
export function audit(
  actorUserId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  db: Db = prisma,
) {
  return db.auditEvent.create({ data: { actorUserId, action, entityType, entityId } });
}
