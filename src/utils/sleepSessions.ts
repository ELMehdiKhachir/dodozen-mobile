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

// Helper: check if session crosses midnight
const crossesMidnight = (start: Date, end: Date): boolean => {
  return start.toDateString() !== end.toDateString();
};

// Helper: split session that crosses midnight into daily sessions
const splitSessionAtMidnight = (
  session: SleepSession,
  startEventId: number,
  endEventId: number
): SleepSession[] => {
  if (!session.end || !crossesMidnight(session.start, session.end)) {
    return [session];
  }

  const result: SleepSession[] = [];

  // First part: start until 00:00
  const midnight = new Date(session.start);
  midnight.setHours(24, 0, 0, 0); // Next day at 00:00

  const firstDuration = Math.max(
    0,
    Math.floor((midnight.getTime() - session.start.getTime()) / 60000)
  );

  result.push({
    start: session.start,
    end: midnight,
    durationMin: firstDuration,
    isOngoing: false,
    startEventId,
    endEventId, // Use same endEventId for first part
    babyId: session.babyId,
    note: session.note,
  });

  // Second part: 00:00 to end
  const secondDuration = Math.max(
    0,
    Math.floor((session.end.getTime() - midnight.getTime()) / 60000)
  );

  result.push({
    start: midnight,
    end: session.end,
    durationMin: secondDuration,
    isOngoing: false,
    startEventId, // Use same startEventId for second part
    endEventId,
    babyId: session.babyId,
    note: session.note,
  });

  return result;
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

      const baseSession: SleepSession = {
        start: currentStart.date,
        end: date,
        durationMin: duration,
        isOngoing: false,
        startEventId: currentStart.eventId,
        endEventId: ev.id,
        babyId: currentStart.babyId,
        note: (ev as any).note ?? undefined,
      };

      // Split if crosses midnight
      const splitSessions = splitSessionAtMidnight(
        baseSession,
        currentStart.eventId,
        ev.id
      );
      sessions.push(...splitSessions);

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
