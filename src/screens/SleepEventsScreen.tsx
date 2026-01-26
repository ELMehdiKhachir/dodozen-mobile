import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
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

  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const handleEditSessionUI = (session: SleepSession) => {
    if (session.isOngoing) return;
    setEditingSession(session);
    setEditModalVisible(true);
  };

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

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>😴 Événements de sommeil</Text>
        <Text style={styles.headerSubtitle}>Suivi des sessions de sommeil</Text>
      </View>

      {/* Baby Selector */}
      <View style={styles.selectorCard}>
        <Text style={styles.selectorLabel}>Sélectionner un bébé</Text>
        <BabySelector
          babies={babies}
          selectedBabyId={selectedBabyId}
          onSelect={setSelectedBabyId}
        />
      </View>

      {/* Baby Info and Today Section */}
      {selectedBaby && (
        <View style={styles.babyInfoCard}>
          <View style={styles.babyInfoContent}>
            <Text style={styles.babyEmoji}>👶</Text>
            <View style={styles.babyTextContent}>
              <Text style={styles.babyName}>{selectedBaby.name}</Text>
              <Text style={styles.babyStatus}>
                {isSleeping ? '🌙 En train de dormir' : '☀️ Réveillé'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              isSleeping ? styles.toggleButtonWakeUp : styles.toggleButtonSleep,
            ]}
            onPress={handleToggleSleep}
            disabled={submitting}
          >
            <Text style={styles.toggleButtonText}>
              {submitting ? '⏳' : isSleeping ? '⏰' : '😴'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Date Navigation */}
      <View style={styles.dateCard}>
        <TouchableOpacity
          style={styles.dateArrowButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() - 1);
            setSelectedDate(newDate);
          }}
        >
          <Text style={styles.dateArrowText}>◀</Text>
        </TouchableOpacity>

        <Text style={styles.dateText}>
          {selectedDate.toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </Text>

        <TouchableOpacity
          style={styles.dateArrowButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() + 1);
            setSelectedDate(newDate);
          }}
        >
          <Text style={styles.dateArrowText}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Timeline Section */}
      <View style={styles.timelineSection}>
        <Text style={styles.sectionTitle}>📅 Timeline du jour</Text>
        <View style={styles.timelineCard}>
          <SleepTimelineDay
            sessions={sessions}
            selectedDate={selectedDate}
            onSessionPress={handleEditSessionUI}
          />
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <View style={styles.statsHeader}>
          <Text style={styles.sectionTitle}>📊 Résumé du jour</Text>
          <TouchableOpacity onPress={() => navigation.navigate('SleepStats')}>
            <Text style={styles.seeMoreLink}>Voir plus →</Text>
          </TouchableOpacity>
        </View>
        <SleepStatsCard stats={stats} />
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>⚡ Actions rapides</Text>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('SleepStats')}
        >
          <Text style={styles.actionIcon}>📈</Text>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Statistiques détaillées</Text>
            <Text style={styles.actionText}>Analyse avancée du sommeil</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('CompareSleep')}
        >
          <Text style={styles.actionIcon}>🔄</Text>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Comparer plusieurs bébés</Text>
            <Text style={styles.actionText}>Analyser et comparer les données</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Sessions History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>📋 Historique</Text>
        <SleepSessionsList
          groupedSessions={groupedSessions}
          onDelete={handleDeleteSession}
          onEdit={handleEditSessionUI}
        />
      </View>

      {/* Edit Modal */}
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
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666666',
  },
  selectorCard: {
    margin: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999999',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  babyInfoCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  babyInfoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  babyEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  babyTextContent: {
    flex: 1,
  },
  babyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  babyStatus: {
    fontSize: 13,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  toggleButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  toggleButtonSleep: {
    backgroundColor: '#FF6B6B',
  },
  toggleButtonWakeUp: {
    backgroundColor: '#FF9800',
  },
  toggleButtonText: {
    fontSize: 20,
  },
  dateCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  dateArrowButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateArrowText: {
    color: '#FF6B6B',
    fontSize: 18,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
    textAlign: 'center',
  },
  timelineSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeMoreLink: {
    fontSize: 13,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  actionsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  actionText: {
    fontSize: 12,
    color: '#999999',
  },
  historySection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
});

export default SleepEventsScreen;
