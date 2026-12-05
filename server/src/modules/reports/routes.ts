// Confidential GBV Reporting (SDS §7.4) and the Brief Service endpoint (SDS §8.3).
import { Router } from 'express';
import type { Report } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { decryptFields, encryptFields, REPORT_ENCRYPTED } from '../../lib/crypto';
import { briefRequestSchema, reportInputSchema } from '../../shared/fields';
import type { BriefOptions } from '../../shared/referral';
import { buildPackageFields, buildStructuredOriginal, loadReferralContext, sharedOptionalKeys } from '../referrals/package';
import { generateAiBrief, signBrief, tokenBinding } from './brief';

export const reportsRouter = Router();
const survivor = requireRole('SURVIVOR');

function toClient(report: Report) {
  const { userId: _omit, ...rest } = decryptFields(report, REPORT_ENCRYPTED);
  return rest;
}

async function ownedReport(userId: string, id: string) {
  const report = await prisma.report.findFirst({ where: { id, userId } });
  if (!report) throw new HttpError(404, 'NOT_FOUND');
  return report;
}

async function ownedActiveIssue(userId: string, issueId: string) {
  const issue = await prisma.caseIssue.findFirst({ where: { id: issueId, userId } });
  if (!issue) throw new HttpError(404, 'ISSUE_NOT_FOUND');
  if (issue.status !== 'ACTIVE') throw new HttpError(409, 'ISSUE_ARCHIVED');
}

/** Saving without requesting legal support leaves the Report as a draft (SDS §7.4 step 2). */
function reportData(input: ReturnType<typeof reportInputSchema.parse>) {
  const { issueId, ...fields } = input;
  return {
    issueId,
    ...encryptFields(fields, REPORT_ENCRYPTED),
    status: input.legalSupportRequested ? ('READY' as const) : ('DRAFT' as const),
  };
}

reportsRouter.post(
  '/reports',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const input = reportInputSchema.parse(req.body);
    await ownedActiveIssue(userId, input.issueId);
    const report = await prisma.report.create({ data: { ...reportData(input), userId } });
    await audit(userId, 'REPORT_CREATED', 'Report', report.id);
    res.status(201).json(toClient(report));
  }),
);

reportsRouter.get(
  '/reports/:id',
  survivor,
  asyncHandler(async (req, res) => {
    res.json(toClient(await ownedReport(req.user!.id, req.params.id)));
  }),
);

reportsRouter.put(
  '/reports/:id',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const existing = await ownedReport(userId, req.params.id);
    if (existing.status === 'REFERRED') throw new HttpError(409, 'REPORT_ALREADY_REFERRED');
    const input = reportInputSchema.parse(req.body);
    await ownedActiveIssue(userId, input.issueId);
    const report = await prisma.report.update({ where: { id: existing.id }, data: reportData(input) });
    await audit(userId, 'REPORT_UPDATED', 'Report', report.id);
    res.json(toClient(report));
  }),
);

reportsRouter.post(
  '/reports/:id/briefs',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const report = await ownedReport(userId, req.params.id);
    // READY, or already REFERRED to another provider (consent is per provider).
    if (report.status === 'DRAFT') throw new HttpError(409, 'REPORT_NOT_READY');
    const { providerId, fieldsShared } = briefRequestSchema.parse(req.body);
    const ctx = await loadReferralContext({ userId, issueId: report.issueId, reportId: report.id, providerId, category: 'LEGAL' });
    const fields = buildPackageFields(ctx, fieldsShared);
    const shared = sharedOptionalKeys(fields);
    const aiEnhanced = await generateAiBrief(ctx, fields);
    const body: BriefOptions = {
      fields,
      structuredOriginal: buildStructuredOriginal(fields),
      aiEnhanced,
      briefToken: aiEnhanced.status === 'COMPLETED' ? signBrief(tokenBinding(ctx, shared), aiEnhanced) : null,
      fieldsShared: shared,
    };
    await audit(userId, 'BRIEF_GENERATED', 'Report', report.id);
    res.json(body);
  }),
);
