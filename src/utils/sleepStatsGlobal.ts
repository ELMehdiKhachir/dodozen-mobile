import { SleepSession } from './sleepSessions';

export type SleepStatsGlobal = {
  totalMinutes: number;
  totalSessions: number;
  averageSessionMinutes: number;
};

export const buildSleepStatsGlobal = (
  sessions: SleepSession[]
): SleepStatsGlobal | null => {
  const finished = sessions.filter(s => !s.isOngoing && s.durationMin !== null);

  if (finished.length === 0) {
    return null;
  }

  const totalMinutes = finished.reduce(
    (sum, s) => sum + (s.durationMin ?? 0),
    0
  );

  return {
    totalMinutes,
    totalSessions: finished.length,
    averageSessionMinutes: Math.round(
      totalMinutes / finished.length
    ),
  };
};
