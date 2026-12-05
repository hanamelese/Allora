// Seed data (SDS §12.4). ALL DATA IS FICTIONAL. Idempotent: safe to run on every start.
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { Prisma, type ProviderType, type ServiceCategory, type SubmissionMode, type IssueType, type Language } from '@prisma/client';
import { env } from './env';
import { prisma } from './lib/prisma';

type Hours = Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', { open: string; close: string } | null>;

const weekdays = (open: string, close: string, sat: { open: string; close: string } | null = null): Hours => ({
  mon: { open, close },
  tue: { open, close },
  wed: { open, close },
  thu: { open, close },
  fri: { open, close },
  sat,
  sun: null,
});
const allWeek = (open: string, close: string): Hours => ({
  mon: { open, close },
  tue: { open, close },
  wed: { open, close },
  thu: { open, close },
  fri: { open, close },
  sat: { open, close },
  sun: { open, close },
});

interface SeedProvider {
  id: string;
  type: ProviderType;
  name: string;
  categories: ServiceCategory[];
  description: string;
  region: string;
  city: string;
  addressNote: string;
  contactChannels: { website?: string; phone?: string; email?: string; inPerson?: string };
  workingHours: Hours;
  languages: Language[];
  issueTypesServed: IssueType[];
  legalFocus?: string[];
  intakeRequirements?: string;
  isVolunteer?: boolean;
  submissionMode: SubmissionMode;
  verified: boolean;
}

const ALL_ISSUES: IssueType[] = [
  'PHYSICAL', 'SEXUAL', 'PSYCHOLOGICAL', 'ECONOMIC', 'HARMFUL_TRADITIONAL_PRACTICE', 'ONLINE_ABUSE', 'OTHER',
];

// Fictional phone numbers use the reserved-looking 000 block so they can never reach a real person.
const providers: SeedProvider[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    type: 'ORGANIZATION',
    name: 'Meskerem Legal Aid Collective (fictional)',
    categories: ['LEGAL'],
    description: 'Fictional legal-aid organization offering free legal information and representation for women.',
    region: 'ADDIS_ABABA',
    city: 'Addis Ababa',
    addressNote: 'Fictional office near a sample landmark, 2nd floor',
    contactChannels: { website: 'https://meskerem-legal.example.org', phone: '+251-000-000-101', email: 'intake@meskerem-legal.example.org', inPerson: 'Walk-in intake on weekday mornings' },
    workingHours: weekdays('08:30', '17:00', { open: '09:00', close: '12:00' }),
    languages: ['am', 'en'],
    issueTypesServed: ALL_ISSUES,
    legalFocus: ['Protection orders', 'Criminal complaints', 'Family law'],
    intakeRequirements: 'A short chronological summary of events, the outcome she is seeking, and any previous reports made.',
    submissionMode: 'PARTNER_DASHBOARD',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    type: 'INDIVIDUAL',
    name: 'Adv. Selam T. (fictional volunteer lawyer)',
    categories: ['LEGAL'],
    description: 'Fictional individual advocate volunteering consultations on family-law and economic-abuse matters.',
    region: 'OROMIA',
    city: 'Adama',
    addressNote: 'Consultations at a fictional community centre',
    contactChannels: { phone: '+251-000-000-102', email: 'selam.t@example.org' },
    workingHours: weekdays('14:00', '18:00'),
    languages: ['am', 'en'],
    issueTypesServed: ['ECONOMIC', 'PSYCHOLOGICAL', 'PHYSICAL', 'OTHER'],
    legalFocus: ['Family law', 'Property and maintenance'],
    intakeRequirements: 'Brief description of the family situation and any court dates already set.',
    isVolunteer: true,
    submissionMode: 'MANUAL',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    type: 'ORGANIZATION',
    name: 'Abay Women’s Rights Association (fictional)',
    categories: ['LEGAL', 'PROTECTION'],
    description: 'Fictional association providing legal accompaniment and safety planning.',
    region: 'AMHARA',
    city: 'Bahir Dar',
    addressNote: 'Fictional address beside a sample market',
    contactChannels: { website: 'https://abay-wra.example.org', phone: '+251-000-000-103', inPerson: 'Appointments preferred' },
    workingHours: weekdays('08:00', '16:30'),
    languages: ['am'],
    issueTypesServed: ['PHYSICAL', 'SEXUAL', 'HARMFUL_TRADITIONAL_PRACTICE', 'PSYCHOLOGICAL'],
    legalFocus: ['Criminal complaints', 'Harmful traditional practices'],
    intakeRequirements: 'Approximate date and place of the incident and whether it is ongoing.',
    submissionMode: 'PARTNER_DASHBOARD',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    type: 'ORGANIZATION',
    name: 'Hawassa Lakeside Health Centre – One-Stop Unit (fictional)',
    categories: ['HEALTHCARE'],
    description: 'Fictional clinic unit offering confidential medical care after violence.',
    region: 'SIDAMA',
    city: 'Hawassa',
    addressNote: 'Fictional clinic, ground floor entrance B',
    contactChannels: { phone: '+251-000-000-104', inPerson: 'Open for walk-in care at all hours' },
    workingHours: allWeek('00:00', '23:59'),
    languages: ['am', 'en'],
    issueTypesServed: ['PHYSICAL', 'SEXUAL', 'OTHER'],
    submissionMode: 'MANUAL',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000105',
    type: 'INDIVIDUAL',
    name: 'Dr. Hiwot M. (fictional general practitioner)',
    categories: ['HEALTHCARE'],
    description: 'Fictional doctor offering confidential consultations for women.',
    region: 'ADDIS_ABABA',
    city: 'Addis Ababa',
    addressNote: 'Fictional private clinic, room 4',
    contactChannels: { phone: '+251-000-000-105', email: 'dr.hiwot@example.org' },
    workingHours: weekdays('09:00', '17:00', { open: '09:00', close: '13:00' }),
    languages: ['am', 'en'],
    issueTypesServed: ['PHYSICAL', 'SEXUAL', 'PSYCHOLOGICAL'],
    submissionMode: 'PARTNER_DASHBOARD',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000106',
    type: 'ORGANIZATION',
    name: 'Tesfa Counselling Circle (fictional)',
    categories: ['PSYCHOSOCIAL'],
    description: 'Fictional organization offering individual and group psychosocial support.',
    region: 'TIGRAY',
    city: 'Mekelle',
    addressNote: 'Fictional community hall, side entrance',
    contactChannels: { website: 'https://tesfa-circle.example.org', phone: '+251-000-000-106', email: 'hello@tesfa-circle.example.org' },
    workingHours: weekdays('08:30', '17:30'),
    languages: ['am', 'en'],
    issueTypesServed: ALL_ISSUES,
    submissionMode: 'PARTNER_DASHBOARD',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000107',
    type: 'INDIVIDUAL',
    name: 'Meron A. (fictional volunteer counsellor)',
    categories: ['PSYCHOSOCIAL'],
    description: 'Fictional trained counsellor volunteering phone and in-person sessions.',
    region: 'DIRE_DAWA',
    city: 'Dire Dawa',
    addressNote: 'Sessions at a fictional youth centre',
    contactChannels: { phone: '+251-000-000-107', inPerson: 'By appointment' },
    workingHours: weekdays('16:00', '20:00', { open: '10:00', close: '14:00' }),
    languages: ['am'],
    issueTypesServed: ['PSYCHOLOGICAL', 'ONLINE_ABUSE', 'ECONOMIC', 'OTHER'],
    isVolunteer: true,
    submissionMode: 'MANUAL',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000108',
    type: 'ORGANIZATION',
    name: 'Safe Haven Shelter Network (fictional)',
    categories: ['PROTECTION', 'PSYCHOSOCIAL'],
    description: 'Fictional network offering temporary safe accommodation and safety planning.',
    region: 'OROMIA',
    city: 'Adama',
    addressNote: 'Location shared only after intake (fictional)',
    contactChannels: { phone: '+251-000-000-108', email: 'intake@safehaven.example.org' },
    workingHours: allWeek('00:00', '23:59'),
    languages: ['am', 'en'],
    issueTypesServed: ['PHYSICAL', 'SEXUAL', 'PSYCHOLOGICAL', 'HARMFUL_TRADITIONAL_PRACTICE'],
    submissionMode: 'PARTNER_DASHBOARD',
    verified: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000109',
    type: 'ORGANIZATION',
    name: 'Community Protection Desk – Bahir Dar (fictional)',
    categories: ['PROTECTION'],
    description: 'Fictional protection desk helping with safety planning and referrals to safe places.',
    region: 'AMHARA',
    city: 'Bahir Dar',
    addressNote: 'Fictional office, ask at reception',
    contactChannels: { phone: '+251-000-000-109', inPerson: 'Weekday walk-ins' },
    workingHours: weekdays('08:00', '17:00'),
    languages: ['am'],
    issueTypesServed: ALL_ISSUES,
    submissionMode: 'MANUAL',
    verified: true,
  },
  // Pending applications for the verification demo
  {
    id: '00000000-0000-4000-8000-000000000201',
    type: 'ORGANIZATION',
    name: 'Rift Valley Women’s Clinic (fictional applicant)',
    categories: ['HEALTHCARE'],
    description: 'Fictional clinic applying to join the platform.',
    region: 'SIDAMA',
    city: 'Hawassa',
    addressNote: 'Fictional address',
    contactChannels: { phone: '+251-000-000-201', email: 'apply@riftvalley-clinic.example.org' },
    workingHours: weekdays('08:00', '17:00'),
    languages: ['am', 'en'],
    issueTypesServed: ['PHYSICAL', 'SEXUAL'],
    submissionMode: 'PARTNER_DASHBOARD',
    verified: false,
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    type: 'INDIVIDUAL',
    name: 'Bethlehem K. (fictional applicant psychologist)',
    categories: ['PSYCHOSOCIAL'],
    description: 'Fictional psychologist applying as an individual professional.',
    region: 'ADDIS_ABABA',
    city: 'Addis Ababa',
    addressNote: 'Fictional practice',
    contactChannels: { email: 'bethlehem.k@example.org' },
    workingHours: weekdays('10:00', '18:00'),
    languages: ['am', 'en'],
    issueTypesServed: ['PSYCHOLOGICAL', 'ONLINE_ABUSE'],
    isVolunteer: true,
    submissionMode: 'PARTNER_DASHBOARD',
    verified: false,
  },
];

const staff = [
  { id: '00000000-0000-4000-8000-000000000301', alias: 'staff-meskerem', email: 'staff1@meskerem-legal.example.org', providerId: providers[0].id },
  { id: '00000000-0000-4000-8000-000000000302', alias: 'staff-tesfa', email: 'staff2@tesfa-circle.example.org', providerId: providers[5].id },
];
export const STAFF_DEMO_PASSWORD = 'Partner-Demo-2026';

// Minimal valid one-page PDF used as a placeholder verification document.
const PLACEHOLDER_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 74>>stream
BT /F1 18 Tf 72 760 Td (FICTIONAL registration document - demo only) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF
`;

async function main() {
  console.log('[seed] seeding fictional data');

  // Admin
  if (env.ADMIN_SEED_EMAIL && env.ADMIN_SEED_PASSWORD) {
    const email = env.ADMIN_SEED_EMAIL.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      await prisma.user.create({
        data: { role: 'ADMIN', alias: 'platform-admin', email, passwordHash: await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12) },
      });
      console.log('[seed] admin created');
    }
  } else {
    console.warn('[seed] ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD not set: no admin created');
  }

  // Providers
  for (const p of providers) {
    const { id, verified, legalFocus, intakeRequirements, isVolunteer, ...rest } = p;
    const data = {
      ...rest,
      contactChannels: rest.contactChannels as Prisma.InputJsonValue,
      workingHours: rest.workingHours as Prisma.InputJsonValue,
      legalFocus: legalFocus ?? [],
      intakeRequirements: intakeRequirements ?? null,
      isVolunteer: isVolunteer ?? false,
      verificationStatus: verified ? ('VERIFIED' as const) : ('PENDING' as const),
      verifiedAt: verified ? new Date('2026-12-01T09:00:00Z') : null,
      agreementStatus: verified ? ('RECORDED' as const) : ('NONE' as const),
    };
    await prisma.provider.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
  console.log(`[seed] ${providers.length} fictional providers upserted`);

  // Verification documents for pending applications
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
  for (const p of providers.filter((x) => !x.verified)) {
    const docId = p.id.replace(/0{3}(\d{3})$/, '900$1');
    const storedName = `${docId}.pdf`;
    const storedPath = path.join(env.UPLOAD_DIR, storedName);
    if (!fs.existsSync(storedPath)) fs.writeFileSync(storedPath, PLACEHOLDER_PDF);
    await prisma.verificationDocument.upsert({
      where: { id: docId },
      create: { id: docId, providerId: p.id, fileName: 'registration-certificate-fictional.pdf', storedPath: storedName, mimeType: 'application/pdf' },
      update: {},
    });
  }

  // Partner staff
  const staffHash = await bcrypt.hash(STAFF_DEMO_PASSWORD, 12);
  for (const s of staff) {
    await prisma.user.upsert({
      where: { id: s.id },
      create: { id: s.id, role: 'PROVIDER_STAFF', alias: s.alias, email: s.email, providerId: s.providerId, passwordHash: staffHash },
      update: { providerId: s.providerId },
    });
  }
  console.log(`[seed] ${staff.length} partner staff logins ready`);

  // Knowledge base presence check (content lives in server/knowledge/)
  const knowledgeDir = path.resolve(__dirname, '../knowledge');
  const legalEntries = fs.existsSync(path.join(knowledgeDir, 'legal'))
    ? fs.readdirSync(path.join(knowledgeDir, 'legal')).filter((f) => f.endsWith('.md'))
    : [];
  const hasGuide = fs.existsSync(path.join(knowledgeDir, 'system-guide.md'));
  console.log(`[seed] knowledge base: ${legalEntries.length} legal entries, system guide ${hasGuide ? 'present' : 'MISSING'}`);

  console.log('[seed] done');
}

main()
  .catch((e) => {
    console.error('[seed] failed:', e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
