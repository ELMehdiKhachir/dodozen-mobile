import { useEffect, useMemo, useState, useCallback } from 'react';
import { getBabies, Baby } from '../api/babies.api';
import {
  createSleepEvent,
  getSleepEvents,
  SleepEvent,
  deleteSleepSession,
  updateSleepEvent,
} from '../api/sleep-events.api';
import { buildSleepSessions, SleepSession } from '../utils/sleepSessions';
import { getAdvancedSleepStats, SleepStatsAdvanced } from '../api/sleep-stats.api';

export const useSleepData = () => {
  const [events, setEvents] = useState<SleepEvent[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [advancedStats, setAdvancedStats] = useState<SleepStatsAdvanced | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date()); // Aujourd'hui par défaut

  // Load data: events and babies
  const loadData = useCallback(async () => {
    try {
      console.log('Loading data...');
      const [allEvents, b] = await Promise.all([getSleepEvents(), getBabies()]);
      console.log('Loaded events:', allEvents.length, 'babies:', b.length);
      setEvents(allEvents);
      setBabies(b);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Erreur chargement données');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load advanced stats for selected baby
  const loadAdvancedStats = useCallback(async () => {
    if (!selectedBabyId) {
      console.log('No baby selected, skipping stats load');
      setAdvancedStats(null);
      return;
    }

    try {
      console.log('Loading advanced stats for baby:', selectedBabyId);
      const stats = await getAdvancedSleepStats(selectedBabyId);
      console.log('Advanced stats loaded:', stats);
      setAdvancedStats(stats);
    } catch (error) {
      console.error('Erreur chargement stats avancées:', error);
      setAdvancedStats(null);
    }
  }, [selectedBabyId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Set default baby when babies loaded
  useEffect(() => {
    console.log('useEffect babies:', babies.length, 'selectedBabyId:', selectedBabyId, 'loading:', loading);
    if (babies.length > 0 && selectedBabyId === null && !loading) {
      console.log('Setting default baby to:', babies[0].id);
      setSelectedBabyId(babies[0].id);
    }
  }, [babies, selectedBabyId, loading]);

  // Load advanced stats when baby changes
  useEffect(() => {
    loadAdvancedStats();
  }, [loadAdvancedStats]);

  // Derivations
  const filteredEvents = useMemo(() => {
    if (!selectedBabyId) return [];
    const filtered = events.filter(e => e.babyId === selectedBabyId);
    console.log('filteredEvents for baby', selectedBabyId, ':', filtered.length, 'events');
    return filtered;
  }, [events, selectedBabyId]);

  const sessions = useMemo(() => {
    const builtSessions = buildSleepSessions(filteredEvents);
    console.log('sessions built:', builtSessions.length, 'sessions');
    return builtSessions;
  }, [filteredEvents]);

  // Use advanced stats from backend instead of local calculation
  const stats = useMemo(() => {
    if (!advancedStats) return null;
    const todayTotalHours = advancedStats.today.totalMinutes / 60;
    return {
      totalHours: todayTotalHours, // For compatibility with screen code
      today: {
        totalMinutes: advancedStats.today.totalMinutes,
        sessionsCount: advancedStats.today.sessionsCount,
        averageSessionMinutes: advancedStats.today.averageSessionMinutes,
      },
      last24h: {
        totalMinutes: advancedStats.last24h.totalMinutes,
        sessionsCount: advancedStats.last24h.sessionsCount,
        averageSessionMinutes: advancedStats.last24h.averageSessionMinutes,
      },
    };
  }, [advancedStats]);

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
      
      if (isSleeping) {
        // Arrêter le sommeil
        await createSleepEvent(selectedBabyId, 'END_SLEEP');
        await loadData();
        
        // Vérifier si la dernière session dure < 1 min et la supprimer
        const updatedSessions = buildSleepSessions(
          events.filter(e => e.babyId === selectedBabyId)
        );
        
        if (updatedSessions.length > 0) {
          const lastSession = updatedSessions[updatedSessions.length - 1];
          if (!lastSession.isOngoing && (lastSession.durationMin ?? 0) < 1) {
            // Supprimer la session de moins d'1 min
            if (lastSession.startEventId && lastSession.endEventId) {
              await deleteSleepSession(lastSession.startEventId, lastSession.endEventId);
            }
          }
        }
      } else {
        // Démarrer le sommeil
        await createSleepEvent(selectedBabyId, 'START_SLEEP');
      }
      
      await loadData();
      await loadAdvancedStats();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSession = async (session: SleepSession) => {
    if (!session.startEventId || !session.endEventId) return;

    try {
      await deleteSleepSession(session.startEventId, session.endEventId);
      await loadData();
      await loadAdvancedStats();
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
      // Update start event with new timestamp (but NOT note - note goes only to END_SLEEP)
      if (payload.startTimestamp !== undefined) {
        await updateSleepEvent(session.startEventId, {
          timestamp: payload.startTimestamp,
        });
      }
      // Update end event with new timestamp and/or note
      if (payload.endTimestamp !== undefined || payload.note !== undefined) {
        const endUpdatePayload: any = {};
        if (payload.endTimestamp !== undefined) endUpdatePayload.timestamp = payload.endTimestamp;
        if (payload.note !== undefined) endUpdatePayload.note = payload.note;
        
        if (Object.keys(endUpdatePayload).length > 0) {
          await updateSleepEvent(session.endEventId, endUpdatePayload);
        }
      }
      await loadData();
      await loadAdvancedStats();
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
    advancedStats,
    selectedDate,
    setSelectedDate,
    isSleeping,
    groupedSessions,
    handleToggleSleep,
    handleDeleteSession,
    handleEditSession,
  };
};