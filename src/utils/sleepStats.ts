import { SleepSession } from './sleepSessions';

export interface SleepDayStat {
  date: string;           // YYYY-MM-DD
  totalMinutes: number;   // total sommeil du jour
  sessions: SleepSession[];
}

/**
 * Calcule la durée d'une session en minutes
 */
export const getSessionDurationMin = (
  start: Date,
  end: Date | null
): number => {
  if (!end) return 0;

  const diffMs = end.getTime() - start.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  return diffMin > 0 ? diffMin : 0;
};

/**
 * Groupe les sessions par jour + calcule le total par jour
 */
export const buildSleepDayStats = (
  sessions: SleepSession[]
): SleepDayStat[] => {
  const map = new Map<string, SleepDayStat>();

  sessions.forEach(session => {
    const dateKey = session.start.toISOString().split('T')[0];

    if (!map.has(dateKey)) {
      map.set(dateKey, {
        date: dateKey,
        totalMinutes: 0,
        sessions: [],
      });
    }

    const day = map.get(dateKey)!;

    const duration = getSessionDurationMin(
      session.start,
      session.end
    );

    day.totalMinutes += duration;
    day.sessions.push(session);
  });

  // Tri des jours (plus récent en premier)
  return Array.from(map.values()).sort(
    (a, b) => b.date.localeCompare(a.date)
  );
};

/**
 * Format helper (ex: 125 -> "2h05")
 */
export const formatMinutes = (min: number): string => {
  if (min <= 0) return '0 min';

  if (min < 60) return `${min} min`;

  const h = Math.floor(min / 60);
  const m = min % 60;

  return m === 0 ? `${h}h` : `${h}h${m.toString().padStart(2, '0')}`;
};
