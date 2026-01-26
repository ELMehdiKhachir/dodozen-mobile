import client from './client';

export type SleepStats = {
  today: {
    totalMinutes: number;
    sessionsCount: number;
    averageSessionMinutes: number;
  };
  last24h: {
    totalMinutes: number;
    sessionsCount: number;
    averageSessionMinutes: number;
  };
};

export type SleepStatsPeriod = {
  totalMinutes: number;
  sessionsCount: number;
  averageSessionMinutes: number;
  longestSessionMinutes: number;
  shortestSessionMinutes: number;
  medianSessionMinutes: number;
  sleepByDay: {
    date: string;
    totalMinutes: number;
    sessionsCount: number;
    averageSessionMinutes: number;
  }[];
};

export type SleepStatsAdvanced = {
  range?: {
    from?: string;
    to?: string;
  };
  today: SleepStatsPeriod;
  last24h: SleepStatsPeriod;
  period: SleepStatsPeriod;
};

export const getSleepStats = async (
  babyId: number
): Promise<SleepStats> => {
  const res = await client.get(
    `/sleep-events/stats?babyId=${babyId}`
  );
  return res.data;
};

export const getAdvancedSleepStats = async (
  babyId: number,
  from?: string,
  to?: string
): Promise<SleepStatsAdvanced> => {
  const params = new URLSearchParams({ babyId: babyId.toString() });
  if (from) params.append('from', from);
  if (to) params.append('to', to);

  const res = await client.get(
    `/sleep-stats/advanced?${params.toString()}`
  );
  return res.data;
};
