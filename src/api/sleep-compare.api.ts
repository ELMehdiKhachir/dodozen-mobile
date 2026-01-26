import client from './client';

export interface SleepCompareResponse {
  range?: {
    from?: string;
    to?: string;
  };
  babies: {
    babyId: number;
    name: string;
    totalMinutes: number;
    sessionsCount: number;
    averageSessionMinutes: number;
    sleepByDay: {
      date: string;
      totalMinutes: number;
    }[];
  }[];
}

export const getSleepComparison = async (
  babyIds: number[],
  from?: Date,
  to?: Date
): Promise<SleepCompareResponse> => {
  const params = new URLSearchParams();
  params.append('babyIds', babyIds.join(','));
  if (from) params.append('from', from.toISOString());
  if (to) params.append('to', to.toISOString());

  const res = await client.get('/sleep-events/stats/compare?' + params.toString());
  return res.data;
};
