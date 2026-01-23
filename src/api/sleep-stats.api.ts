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

export const getSleepStats = async (
  babyId: number
): Promise<SleepStats> => {
  const res = await client.get(
    `/sleep-events/stats?babyId=${babyId}`
  );
  return res.data;
};
