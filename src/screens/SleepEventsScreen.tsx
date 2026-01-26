import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Button,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

import { SleepSession } from '../utils/sleepSessions';

import { useSleepData } from '../hooks/useSleepData';

import BabySelector from '../components/BabySelector';
import SleepSessionsList from '../components/SleepSessionsList';
import EditSleepSessionModal from '../components/EditSleepSessionModal';
import SleepStatsCard from '../components/SleepStatsCard';
import SleepTimelineDay from '../components/SleepTimelineDay';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SleepEvents'>;

const SleepEventsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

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
    advancedStats,
    selectedDate,
    setSelectedDate,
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

      {/* Sélecteur de date pour la timeline */}
      <View style={styles.dateSelector}>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() - 1);
            setSelectedDate(newDate);
          }}
        >
          <Text style={styles.dateButtonText}>◀</Text>
        </TouchableOpacity>

        <Text style={styles.dateText}>
          {selectedDate.toLocaleDateString('fr-FR', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          })}
        </Text>

        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() + 1);
            setSelectedDate(newDate);
          }}
        >
          <Text style={styles.dateButtonText}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Timeline journalière */}
      <SleepTimelineDay
        sessions={sessions}
        selectedDate={selectedDate}
        onSessionPress={handleEditSessionUI}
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

      {/* Bouton vers stats avancées */}
      <Button
        title="📊 Voir les stats avancées"
        onPress={() => navigation.navigate('SleepStats')}
      />

      <View style={{ height: 16 }} />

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
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  dateButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  dateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    minWidth: 100,
    textAlign: 'center',
  },
});

export default SleepEventsScreen;
