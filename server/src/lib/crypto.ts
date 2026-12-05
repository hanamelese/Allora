// Field-level AES-256-GCM encryption (SDS §5, §10).
import crypto from 'node:crypto';
import { env } from '../env';

const KEY = Buffer.from(env.FIELD_ENCRYPTION_KEY, 'base64');
const PREFIX = 'v1';

export function encryptField(plain: string | null | undefined): string | null {
  if (plain === null || plain === undefined || plain === '') return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const ct = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [PREFIX, iv.toString('base64'), tag.toString('base64'), ct.toString('base64')].join(':');
}

export function decryptField(stored: string | null | undefined): string | null {
  if (!stored) return null;
  const [prefix, ivB64, tagB64, ctB64] = stored.split(':');
  if (prefix !== PREFIX || !ivB64 || !tagB64 || ctB64 === undefined) {
    throw new Error('Unrecognised ciphertext format');
  }
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(ctB64, 'base64')), decipher.final()]).toString('utf8');
}

export const PROFILE_ENCRYPTED = ['fullName', 'safeContactDetail'] as const;
export const ISSUE_ENCRYPTED = [
  'incidentPlaceNote', 'perpetratorDetails', 'narrative', 'healthConcernNote', 'previousReportNote', 'witnessesNote',
] as const;

type Rec = Record<string, unknown>;

export function encryptFields<T extends Rec>(obj: T, keys: readonly string[]): T {
  const out: Rec = { ...obj };
  for (const k of keys) {
    if (k in out) out[k] = encryptField(out[k] as string | null);
  }
  return out as T;
}

export function decryptFields<T extends Rec>(obj: T, keys: readonly string[]): T {
  const out: Rec = { ...obj };
  for (const k of keys) {
    if (k in out) out[k] = decryptField(out[k] as string | null);
  }
  return out as T;
}

export const REPORT_ENCRYPTED = ['previousLegalAction', 'additionalStatement'] as const;

/** Encrypts a JSON value (e.g. a Referral Package snapshot). */
export function encryptJson(value: unknown): string {
  return encryptField(JSON.stringify(value)) as string;
}

export function decryptJson<T>(stored: string): T {
  return JSON.parse(decryptField(stored) as string) as T;
}
