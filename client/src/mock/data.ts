// MOCK DATA for the remaining UI-only shells (Phase 4 screens). All fictional. Replaced by live API data in later phases.
import type { ServiceCategory } from '@/lib/types';
import type { PackageField } from '@shared/referral';

export type Hours = Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', { open: string; close: string } | null>;

export interface MockProvider {
  id: string;
  type: 'ORGANIZATION' | 'INDIVIDUAL';
  name: string;
  categories: ServiceCategory[];
  region: string;
  city: string;
  addressNote: string;
  workingHours: Hours;
  languages: ('am' | 'en')[];
  contactChannels: { website?: string; phone?: string; email?: string; inPerson?: string };
  isVolunteer: boolean;
  submissionMode: 'PARTNER_DASHBOARD' | 'MANUAL';
  whyMatch: string;
}

const wk = (open: string, close: string, sat: { open: string; close: string } | null = null): Hours => ({
  mon: { open, close }, tue: { open, close }, wed: { open, close }, thu: { open, close }, fri: { open, close }, sat, sun: null,
});
const all = (open: string, close: string): Hours => ({
  mon: { open, close }, tue: { open, close }, wed: { open, close }, thu: { open, close }, fri: { open, close }, sat: { open, close }, sun: { open, close },
});

export const mockProviders: MockProvider[] = [
  {
    id: 'mock-legal-1', type: 'ORGANIZATION', name: 'Meskerem Legal Aid Collective (fictional)', categories: ['LEGAL'],
    region: 'ADDIS_ABABA', city: 'Addis Ababa', addressNote: 'Fictional office, 2nd floor', workingHours: wk('08:30', '17:00', { open: '09:00', close: '12:00' }),
    languages: ['am', 'en'], contactChannels: { website: 'https://meskerem-legal.example.org', phone: '+251-000-000-101', email: 'intake@meskerem-legal.example.org', inPerson: 'Weekday mornings' },
    isVolunteer: false, submissionMode: 'PARTNER_DASHBOARD', whyMatch: 'Same city, speaks your language, handles protection orders.',
  },
  {
    id: 'mock-legal-2', type: 'INDIVIDUAL', name: 'Adv. Selam T. (fictional volunteer lawyer)', categories: ['LEGAL'],
    region: 'OROMIA', city: 'Adama', addressNote: 'Fictional community centre', workingHours: wk('14:00', '18:00'),
    languages: ['am', 'en'], contactChannels: { phone: '+251-000-000-102', email: 'selam.t@example.org' },
    isVolunteer: true, submissionMode: 'MANUAL', whyMatch: 'Family-law focus and speaks Amharic.',
  },
  {
    id: 'mock-health-1', type: 'ORGANIZATION', name: 'Hawassa Lakeside Health Centre (fictional)', categories: ['HEALTHCARE'],
    region: 'SIDAMA', city: 'Hawassa', addressNote: 'Fictional clinic, entrance B', workingHours: all('00:00', '23:59'),
    languages: ['am', 'en'], contactChannels: { phone: '+251-000-000-104', inPerson: 'Walk-in at all hours' },
    isVolunteer: false, submissionMode: 'MANUAL', whyMatch: 'Open now and offers confidential care after violence.',
  },
  {
    id: 'mock-health-2', type: 'INDIVIDUAL', name: 'Dr. Hiwot M. (fictional GP)', categories: ['HEALTHCARE'],
    region: 'ADDIS_ABABA', city: 'Addis Ababa', addressNote: 'Fictional clinic, room 4', workingHours: wk('09:00', '17:00'),
    languages: ['am', 'en'], contactChannels: { phone: '+251-000-000-105', email: 'dr.hiwot@example.org' },
    isVolunteer: false, submissionMode: 'PARTNER_DASHBOARD', whyMatch: 'Same city and accepts digital referrals.',
  },
  {
    id: 'mock-psych-1', type: 'ORGANIZATION', name: 'Tesfa Counselling Circle (fictional)', categories: ['PSYCHOSOCIAL'],
    region: 'TIGRAY', city: 'Mekelle', addressNote: 'Fictional community hall', workingHours: wk('08:30', '17:30'),
    languages: ['am', 'en'], contactChannels: { website: 'https://tesfa-circle.example.org', phone: '+251-000-000-106' },
    isVolunteer: false, submissionMode: 'PARTNER_DASHBOARD', whyMatch: 'Supports all issue types and accepts digital referrals.',
  },
  {
    id: 'mock-psych-2', type: 'INDIVIDUAL', name: 'Meron A. (fictional volunteer counsellor)', categories: ['PSYCHOSOCIAL'],
    region: 'DIRE_DAWA', city: 'Dire Dawa', addressNote: 'Fictional youth centre', workingHours: wk('16:00', '20:00', { open: '10:00', close: '14:00' }),
    languages: ['am'], contactChannels: { phone: '+251-000-000-107', inPerson: 'By appointment' },
    isVolunteer: true, submissionMode: 'MANUAL', whyMatch: 'Speaks Amharic and offers evening sessions.',
  },
  {
    id: 'mock-prot-1', type: 'ORGANIZATION', name: 'Safe Haven Shelter Network (fictional)', categories: ['PROTECTION', 'PSYCHOSOCIAL'],
    region: 'OROMIA', city: 'Adama', addressNote: 'Location shared after intake', workingHours: all('00:00', '23:59'),
    languages: ['am', 'en'], contactChannels: { phone: '+251-000-000-108', email: 'intake@safehaven.example.org' },
    isVolunteer: false, submissionMode: 'PARTNER_DASHBOARD', whyMatch: 'Open now; offers safe accommodation.',
  },
  {
    id: 'mock-prot-2', type: 'ORGANIZATION', name: 'Community Protection Desk – Bahir Dar (fictional)', categories: ['PROTECTION'],
    region: 'AMHARA', city: 'Bahir Dar', addressNote: 'Fictional office, ask at reception', workingHours: wk('08:00', '17:00'),
    languages: ['am'], contactChannels: { phone: '+251-000-000-109', inPerson: 'Weekday walk-ins' },
    isVolunteer: false, submissionMode: 'MANUAL', whyMatch: 'Safety planning services in your region.',
  },
];

/** Sample Referral Package for the Phase 4 `/connect` shell only (fictional). */
export const mockPackage: PackageField[] = [
  { key: 'alias', section: 'survivor', state: 'SHARED', optional: false, value: 'Hana (fictional)' },
  { key: 'preferredLanguage', section: 'survivor', state: 'SHARED', optional: false, value: 'am' },
  { key: 'region', section: 'survivor', state: 'SHARED', optional: false, value: 'ADDIS_ABABA' },
  { key: 'city', section: 'survivor', state: 'SHARED', optional: true, value: 'Addis Ababa' },
  { key: 'fullName', section: 'survivor', state: 'WITHHELD', optional: true },
  { key: 'ageRange', section: 'survivor', state: 'SHARED', optional: true, value: 'AGE_25_34' },
  { key: 'issueType', section: 'issue', state: 'SHARED', optional: false, value: 'PSYCHOLOGICAL' },
  { key: 'isOngoing', section: 'issue', state: 'SHARED', optional: false, value: false },
  { key: 'narrative', section: 'issue', state: 'SHARED', optional: true, value: 'Fictional sample narrative used for the prototype preview.' },
  { key: 'perpetrator', section: 'issue', state: 'WITHHELD', optional: true },
  { key: 'desiredOutcomes', section: 'issue', state: 'SHARED', optional: false, value: ['COUNSELLING'] },
];

export const mockApplications = [
  { id: 'app-1', name: 'Rift Valley Women’s Clinic (fictional applicant)', type: 'ORGANIZATION' as const, categories: ['HEALTHCARE'] as ServiceCategory[], city: 'Hawassa', submittedAt: '2026-12-03', document: 'registration-certificate-fictional.pdf' },
  { id: 'app-2', name: 'Bethlehem K. (fictional applicant psychologist)', type: 'INDIVIDUAL' as const, categories: ['PSYCHOSOCIAL'] as ServiceCategory[], city: 'Addis Ababa', submittedAt: '2026-12-04', document: 'professional-licence-fictional.pdf' },
];

export const mockManualReferrals = [
  { id: 'ref-2001', provider: 'Adv. Selam T. (fictional volunteer lawyer)', channel: 'Phone +251-000-000-102', status: 'PENDING_MANUAL_DELIVERY', createdAt: '2026-12-04' },
  { id: 'ref-2002', provider: 'Hawassa Lakeside Health Centre (fictional)', channel: 'In person, entrance B', status: 'DELIVERED_MANUALLY', createdAt: '2026-12-01' },
];
