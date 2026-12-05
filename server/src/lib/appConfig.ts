import fs from 'node:fs';
import path from 'node:path';
import { env } from '../env';

const EMERGENCY_PATH = path.resolve(__dirname, '../../config/emergency.json');

interface EmergencyContact {
  name: string;
  number: string;
  description?: string;
  verified?: boolean;
}

/** Only verified contacts reach the browser (SDS §6: never show unverified numbers). */
function loadEmergencyContacts(): EmergencyContact[] {
  try {
    const raw = JSON.parse(fs.readFileSync(EMERGENCY_PATH, 'utf8')) as { contacts?: EmergencyContact[] };
    return (raw.contacts ?? []).filter((c) => c.verified === true && c.name && c.number);
  } catch {
    return [];
  }
}

/** Public, non-secret runtime config injected into index.html. */
export function publicAppConfig() {
  return {
    quickExitUrl: env.QUICK_EXIT_URL,
    idleLockMinutes: env.IDLE_LOCK_MINUTES,
    emergencyContacts: loadEmergencyContacts(),
  };
}

export function injectAppConfig(html: string) {
  const json = JSON.stringify(publicAppConfig()).replace(/</g, '\\u003c');
  return html.replace('<!--APP_CONFIG-->', `<script>window.__APP_CONFIG__=${json}</script>`);
}
