import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Button,
  ScrollView,
} from 'react-native';

import { getBabies, Baby } from '../api/babies.api';
import {
  createSleepEvent,
  getSleepEvents,
  SleepEvent,
  deleteSleepSession,
  updateSleepEvent, // ✅ IMPORTANT
} from '../api/sleep-events.api';

import { buildSleepSessions, SleepSession } from '../utils/sleepSessions';

import BabySelector from '../components/BabySelector';
import SleepSessionsList from '../components/SleepSessionsList';
import EditSleepSessionModal from '../components/EditSleepSessionModal';

const SleepEventsScreen: React.FC = () => {
  const [events, setEvents] = useState<SleepEvent[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const loadData = async () => {
    try {
      const [allEvents, b] = await Promise.all([getSleepEvents(), getBabies()]);
      setEvents(allEvents);
      setBabies(b);

      if (b.length && selectedBabyId === null) {
        setSelectedBabyId(b[0].id);
      }
    } catch {
      alert('Erreur chargement données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // events du bébé sélectionné
  const filteredEvents = useMemo(() => {
    if (!selectedBabyId) return [];
    return events.filter(e => e.babyId === selectedBabyId);
  }, [events, selectedBabyId]);

  // sessions calculées (source de vérité UI)
  const sessions = useMemo(() => buildSleepSessions(filteredEvents), [filteredEvents]);

  // ✅ Source de vérité du bouton : session en cours
  const isSleeping = sessions.some(s => s.isOngoing === true);

  const handleToggleSleep = async () => {
    if (!selectedBabyId || submitting) return;

    try {
      setSubmitting(true);
      const type = isSleeping ? 'END_SLEEP' : 'START_SLEEP';
      await createSleepEvent(selectedBabyId, type);
      await loadData();
    } catch {
      alert("Erreur création d'événement sommeil");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSession = async (session: SleepSession) => {
    if (!session.endEventId) {
      alert('Impossible de supprimer une session en cours');
      return;
    }
    if (!session.startEventId) {
      alert('Session invalide (startEventId manquant)');
      return;
    }

    try {
      await deleteSleepSession(session.startEventId, session.endEventId);
      await loadData();
    } catch {
      alert('Erreur suppression session');
    }
  };

  const handleEditSession = (session: SleepSession) => {
    if (session.isOngoing) {
      alert('Impossible de modifier une session en cours');
      return;
    }
    setEditingSession(session);
    setEditModalVisible(true);
  };

  const handleCloseEdit = () => {
    setEditModalVisible(false);
    setEditingSession(null);
  };

  const handleSaveEdit = async (payload: {
  startTimestamp?: string;
  endTimestamp?: string;
  note?: string;
}) => {
  if (!editingSession) return;

  try {
    setSubmitting(true);

    // ⏱️ START modifié ?
    if (
      payload.startTimestamp &&
      editingSession.startEventId &&
      payload.startTimestamp !== editingSession.start.toISOString()
    ) {
      await updateSleepEvent(editingSession.startEventId, {
        timestamp: payload.startTimestamp,
      });
    }

    // ⏱️ END / NOTE (END_SLEEP)
    if (editingSession.endEventId) {
      const endPayload: {
        timestamp?: string;
        note?: string;
      } = {};

      if (
        payload.endTimestamp &&
        editingSession.end &&
        payload.endTimestamp !== editingSession.end.toISOString()
      ) {
        endPayload.timestamp = payload.endTimestamp;
      }

      if (payload.note !== undefined) {
        endPayload.note = payload.note;
      }

      // 👉 on appelle seulement si quelque chose a changé
      if (Object.keys(endPayload).length > 0) {
        await updateSleepEvent(editingSession.endEventId, endPayload);
      }
    }

    handleCloseEdit();
    await loadData();
  } catch {
    alert('Erreur modification session');
  } finally {
    setSubmitting(false);
  }
};



  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <BabySelector
        babies={babies}
        selectedBabyId={selectedBabyId}
        onSelect={setSelectedBabyId}
      />

      <Button
        title={isSleeping ? 'Bébé se réveille ⏰' : 'Bébé s’endort 😴'}
        onPress={handleToggleSleep}
        disabled={submitting || !selectedBabyId}
      />

      <View style={{ height: 16 }} />

      <Text style={styles.title}>Historique des sessions</Text>

      <SleepSessionsList
        sessions={sessions}
        onDelete={handleDeleteSession}
        onEdit={handleEditSession}
      />

      <EditSleepSessionModal
        visible={editModalVisible}
        session={editingSession}
        onClose={handleCloseEdit}
        onSave={handleSaveEdit}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontWeight: 'bold', fontSize: 16, marginBottom: 12 },
});

export default SleepEventsScreen;
