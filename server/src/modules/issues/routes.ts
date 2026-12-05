import { Router } from 'express';
import type { CaseIssue } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { decryptFields, encryptFields, ISSUE_ENCRYPTED } from '../../lib/crypto';
import { issueInputSchema, issueUpdateSchema } from '../../shared/fields';

export const issuesRouter = Router();
const survivor = requireRole('SURVIVOR');

const reportSummary = { select: { id: true, status: true, legalSupportRequested: true, createdAt: true } } as const;

function toClient(issue: CaseIssue & { reports?: unknown }) {
  const { userId: _omit, ...rest } = decryptFields(issue, ISSUE_ENCRYPTED);
  return {
    ...rest,
    occurredOn: issue.occurredOn ? issue.occurredOn.toISOString().slice(0, 10) : null,
  };
}

function toDb<T extends { occurredOn?: string | null }>(input: T) {
  const { occurredOn, ...rest } = input;
  const data: Record<string, unknown> = encryptFields(rest as Record<string, unknown>, ISSUE_ENCRYPTED);
  if (occurredOn !== undefined) data.occurredOn = occurredOn ? new Date(`${occurredOn}T00:00:00Z`) : null;
  return data;
}

async function ownedIssue(userId: string, id: string) {
  const issue = await prisma.caseIssue.findFirst({ where: { id, userId } });
  if (!issue) throw new HttpError(404, 'NOT_FOUND');
  return issue;
}

issuesRouter.get(
  '/issues',
  survivor,
  asyncHandler(async (req, res) => {
    const issues = await prisma.caseIssue.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: { reports: reportSummary },
    });
    res.json(issues.map(toClient));
  }),
);

issuesRouter.post(
  '/issues',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const input = issueInputSchema.parse(req.body);
    const issue = await prisma.caseIssue.create({
      data: { ...(toDb(input) as Omit<typeof input, 'occurredOn'>), userId },
      include: { reports: reportSummary },
    });
    await audit(userId, 'ISSUE_CREATED', 'CaseIssue', issue.id);
    res.status(201).json(toClient(issue));
  }),
);

issuesRouter.put(
  '/issues/:id',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    await ownedIssue(userId, req.params.id);
    const input = issueUpdateSchema.parse(req.body);
    const issue = await prisma.caseIssue.update({
      where: { id: req.params.id },
      data: toDb(input),
      include: { reports: reportSummary },
    });
    const action = input.status === 'ARCHIVED' ? 'ISSUE_ARCHIVED' : 'ISSUE_UPDATED';
    await audit(userId, action, 'CaseIssue', issue.id);
    res.json(toClient(issue));
  }),
);

issuesRouter.delete(
  '/issues/:id',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    await ownedIssue(userId, req.params.id);
    await prisma.caseIssue.delete({ where: { id: req.params.id } });
    await audit(userId, 'ISSUE_DELETED', 'CaseIssue', req.params.id);
    res.status(204).end();
  }),
);
