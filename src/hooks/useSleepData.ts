import { useEffect, useMemo, useState, useCallback } from 'react';
import { getBabies, Baby } from '../api/babies.api';
import {
  createSleepEvent,
  getSleepEvents,
  SleepEvent,
  deleteSleepSession,
  updateSleepSession,
} from '../api/sleep-events.api';
import { buildSleepSessions, SleepSession } from '../utils/sleepSessions';
import { SleepStats } from '../api/sleep-stats.api';

const calculateSleepStats = (sessions: SleepSession[]): SleepStats => {
  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Pour "Dernières 24h" = journée d'avant complète
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setHours(23, 59, 59, 999);

  const computeStats = (from: Date, to: Date) => {
    let totalMinutes = 0;
    let sessionsCount = 0;

    sessions.forEach(s => {
      const sessionStart = s.start;
      const sessionEnd = s.end || now; // Pour ongoing, utiliser maintenant

      const effectiveStart = sessionStart < from ? from : sessionStart;
      const effectiveEnd = sessionEnd > to ? to : sessionEnd;

      if (effectiveEnd > effectiveStart) {
        const minutes = Math.floor(
          (effectiveEnd.getTime() - effectiveStart.getTime()) / 60000
        );

        if (minutes > 0) {
          totalMinutes += minutes;
          sessionsCount += 1;
        }
      }
    });

    const averageSessionMinutes = sessionsCount > 0 ? Math.round(totalMinutes / sessionsCount) : 0;
    return { totalMinutes, sessionsCount, averageSessionMinutes };
  };

  return {
    today: computeStats(today, now),
    last24h: computeStats(yesterday, endOfYesterday),
  };
};

export const useSleepData = () => {
  const [events, setEvents] = useState<SleepEvent[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Load data: events and babies
  const loadData = useCallback(async () => {
    try {
      const [allEvents, b] = await Promise.all([getSleepEvents(), getBabies()]);
      setEvents(allEvents);
      setBabies(b);
    } catch {
      alert('Erreur chargement données');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Set default baby when babies loaded
  useEffect(() => {
    if (babies.length && selectedBabyId === null) {
      setSelectedBabyId(babies[0].id);
    }
  }, [babies, selectedBabyId]);

  // Derivations
  const filteredEvents = useMemo(() => {
    if (!selectedBabyId) return [];
    return events.filter(e => e.babyId === selectedBabyId);
  }, [events, selectedBabyId]);

  const sessions = useMemo(() => buildSleepSessions(filteredEvents), [filteredEvents]);

  const stats = useMemo(() => calculateSleepStats(sessions), [sessions]);

  const isSleeping = sessions.some(s => s.isOngoing);

  const groupedSessions = useMemo(() => {
    return sessions.reduce<Record<string, SleepSession[]>>((acc, session) => {
      const key = session.start.toISOString().split('T')[0];
      acc[key] = acc[key] || [];
      acc[key].push(session);
      acc[key].sort((a, b) => b.start.getTime() - a.start.getTime());
      return acc;
    }, {});
  }, [sessions]);

  // Actions
  const handleToggleSleep = async () => {
    if (!selectedBabyId || submitting) return;

    try {
      setSubmitting(true);
      await createSleepEvent(selectedBabyId, isSleeping ? 'END_SLEEP' : 'START_SLEEP');
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSession = async (session: SleepSession) => {
    if (!session.startEventId || !session.endEventId) return;

    try {
      await deleteSleepSession(session.startEventId, session.endEventId);
      await loadData();
    } catch {
      alert('Erreur suppression session');
    }
  };

  const handleEditSession = async (session: SleepSession, payload: {
    startTimestamp?: string;
    endTimestamp?: string;
    note?: string;
  }) => {
    if (!session.startEventId || !session.endEventId) return;

    try {
      setSubmitting(true);
      await updateSleepSession({
        startEventId: session.startEventId,
        endEventId: session.endEventId,
        startTimestamp: payload.startTimestamp,
        endTimestamp: payload.endTimestamp,
        note: payload.note,
      });
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  return {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    loading,
    submitting,
    sessions,
    stats,
    isSleeping,
    groupedSessions,
    handleToggleSleep,
    handleDeleteSession,
    handleEditSession,
  };
};