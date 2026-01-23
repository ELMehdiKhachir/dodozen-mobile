import client from './client';

export interface SleepEvent {
  id: number;
  type: 'START_SLEEP' | 'END_SLEEP';
  timestamp: string;
  babyId: number;
}

export const createSleepEvent = async (
  babyId: number,
  type: 'START_SLEEP' | 'END_SLEEP'
) => {
  const res = await client.post('/sleep-events', {
    babyId,
    type,
  });
  return res.data;
};

export const getSleepEvents = async (): Promise<SleepEvent[]> => {
  const res = await client.get('/sleep-events');
  return res.data;
};

export const updateSleepEvent = async (
  eventId: number,
  payload: { timestamp?: string; note?: string }
) => {

  console.log(" eventId, payload PATCH /sleep-events", eventId, payload);
  return client.patch(`/sleep-events/${eventId}`, payload);
};

export const deleteSleepSession = async (
  startEventId: number,
  endEventId: number
) => {
  return client.delete('/sleep-events/session', {
    data: { startEventId, endEventId },
  });
};

// =====================
// UPDATE SESSION (ATOMIQUE)
// =====================
export const updateSleepSession = async (payload: {
  startEventId: number;
  endEventId: number;
  startTimestamp?: string;
  endTimestamp?: string;
  note?: string;
}) => {
  return client.patch('/sleep-events/session', payload);
};
