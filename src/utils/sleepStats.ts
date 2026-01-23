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
export const buildSleepDayStats = (sessions: SleepSession[]) => {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  let todayTotal = 0;
  let todayCount = 0;

  let last24hTotal = 0;
  let last24hCount = 0;

  sessions.forEach(session => {
    // ❗️IMPORTANT : on ignore les sessions en cours
    if (session.isOngoing || !session.end || session.durationMin == null) {
      return;
    }

    const start = session.start;

    // 👉 Aujourd’hui
    if (start >= startOfToday) {
      todayTotal += session.durationMin;
      todayCount += 1;
    }

    // 👉 Dernières 24h
    if (start >= last24h) {
      last24hTotal += session.durationMin;
      last24hCount += 1;
    }
  });

  return {
    today: {
      totalMinutes: todayTotal,
      sessionsCount: todayCount,
      averageSessionMinutes:
        todayCount > 0 ? Math.round(todayTotal / todayCount) : 0,
    },
    last24h: {
      totalMinutes: last24hTotal,
      sessionsCount: last24hCount,
      averageSessionMinutes:
        last24hCount > 0 ? Math.round(last24hTotal / last24hCount) : 0,
    },
  };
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
