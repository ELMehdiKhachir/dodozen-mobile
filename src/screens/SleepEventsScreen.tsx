import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Button,
  ScrollView,
} from 'react-native';

import { SleepSession } from '../utils/sleepSessions';

import { useSleepData } from '../hooks/useSleepData';

import BabySelector from '../components/BabySelector';
import SleepSessionsList from '../components/SleepSessionsList';
import EditSleepSessionModal from '../components/EditSleepSessionModal';
import SleepStatsCard from '../components/SleepStatsCard';

const SleepEventsScreen: React.FC = () => {
  // Utilisation du hook personnalisé pour la logique de données
  // Source de vérité unique : events du backend
  // Sessions et stats dérivées automatiquement via useMemo
  const {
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
  } = useSleepData();

  // État local pour la modal d'édition (UI seulement)
  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Gestion de l'édition : ouvrir la modal
  const handleEditSessionUI = (session: SleepSession) => {
    if (session.isOngoing) return; // Pas d'édition pour les sessions en cours
    setEditingSession(session);
    setEditModalVisible(true);
  };

  // Sauvegarde de l'édition : appeler le hook et fermer la modal
  const handleSaveEdit = async (payload: {
    startTimestamp?: string;
    endTimestamp?: string;
    note?: string;
  }) => {
    if (!editingSession) return;

    await handleEditSession(editingSession, payload);
    setEditModalVisible(false);
    setEditingSession(null);
  };

  // UI de chargement
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Sélecteur de bébé */}
      <BabySelector
        babies={babies}
        selectedBabyId={selectedBabyId}
        onSelect={setSelectedBabyId}
      />

      {/* Bouton toggle sommeil */}
      <Button
        title={isSleeping ? 'Bébé se réveille ⏰' : 'Bébé s’endort 😴'}
        onPress={handleToggleSleep}
        disabled={submitting || !selectedBabyId}
      />

      <View style={{ height: 16 }} />

      {/* Stats calculées automatiquement depuis les sessions */}
      <SleepStatsCard stats={stats} />

      {/* Titre historique */}
      <Text style={styles.title}>Historique des sessions</Text>

      {/* Liste des sessions groupées par jour */}
      <SleepSessionsList
        groupedSessions={groupedSessions}
        onDelete={handleDeleteSession}
        onEdit={handleEditSessionUI}
      />

      {/* Modal d'édition */}
      <EditSleepSessionModal
        visible={editModalVisible}
        session={editingSession}
        onClose={() => setEditModalVisible(false)}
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
