import { SleepEvent } from '../api/sleep-events.api';

export interface SleepSession {
  start: Date;
  end: Date | null;
  durationMin: number | null;
  isOngoing: boolean;

  startEventId?: number;
  endEventId?: number;
  babyId: number;

  note?: string;
}

const safeDate = (iso: string) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
};

export const buildSleepSessions = (events: SleepEvent[]): SleepSession[] => {
  if (!events || events.length === 0) return [];

  const ordered = [...events]
    .filter(e => !!e.timestamp)
    .sort((a, b) => {
      const da = safeDate(a.timestamp)?.getTime() ?? 0;
      const db = safeDate(b.timestamp)?.getTime() ?? 0;
      return da - db;
    });

  const sessions: SleepSession[] = [];

  let currentStart: { date: Date; eventId: number; babyId: number } | null = null;

  for (const ev of ordered) {
    const date = safeDate(ev.timestamp);
    if (!date) continue;

    if (ev.type === 'START_SLEEP') {
      // NOTE: si plusieurs START consécutifs existent,
      // on garde le dernier (data imparfaite)
      currentStart = { date, eventId: ev.id, babyId: ev.babyId };
      continue;
    }

    if (ev.type === 'END_SLEEP') {
      if (!currentStart) continue;

      const duration = Math.max(
        0,
        Math.floor((date.getTime() - currentStart.date.getTime()) / 60000)
      );

      sessions.push({
        start: currentStart.date,
        end: date,
        durationMin: duration,
        isOngoing: false,
        startEventId: currentStart.eventId,
        endEventId: ev.id,
        babyId: currentStart.babyId,
        note: (ev as any).note ?? undefined,
      });

      currentStart = null;
    }
  }

  if (currentStart) {
    sessions.push({
      start: currentStart.date,
      end: null,
      durationMin: null,
      isOngoing: true,
      startEventId: currentStart.eventId,
      babyId: currentStart.babyId,
    });
  }

  return sessions.sort((a, b) => b.start.getTime() - a.start.getTime());
};
