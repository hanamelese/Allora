import type { Hours } from '@/mock/data';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export function isOpenNow(hours: Hours, now = new Date()): boolean {
  const day = hours[DAYS[now.getDay()]];
  if (!day) return false;
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  return mins >= toMin(day.open) && mins <= toMin(day.close);
}

export const DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
