export interface EmergencyContact {
  name: string;
  number: string;
  description?: string;
}

interface AppConfig {
  quickExitUrl: string;
  idleLockMinutes: number;
  emergencyContacts: EmergencyContact[];
}

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<AppConfig>;
  }
}

/** Runtime config injected by the server into index.html. */
export const appConfig: AppConfig = {
  quickExitUrl: window.__APP_CONFIG__?.quickExitUrl ?? 'https://www.google.com',
  idleLockMinutes: window.__APP_CONFIG__?.idleLockMinutes ?? 10,
  emergencyContacts: window.__APP_CONFIG__?.emergencyContacts ?? [],
};
