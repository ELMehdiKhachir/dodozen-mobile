import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

import { SleepSession } from '../utils/sleepSessions';

import { useSleepData } from '../hooks/useSleepData';

import BabySelector from '../components/BabySelector';
import SleepSessionsList from '../components/SleepSessionsList';
import EditSleepSessionModal from '../components/EditSleepSessionModal';
import SleepStatsCard from '../components/SleepStatsCard';
import SleepTimelineDay from '../components/SleepTimelineDay';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SleepEvents'>;

const SleepEventsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const params = route.params as { babyId?: number } | undefined;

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
  const [showBabySelector, setShowBabySelector] = useState(false);

  // Set baby from navigation params when screen first loads
  React.useEffect(() => {
    if (params?.babyId && babies.length > 0 && selectedBabyId !== params.babyId) {
      setSelectedBabyId(params.babyId);
    }
  }, [params?.babyId, babies.length]);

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
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#7CB7FF" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  // Filter sessions for selected date
  const todaySessions = sessions.filter(session => {
    if (!session.start) return false;
    const sessionDate = new Date(session.start);
    return (
      sessionDate.getFullYear() === selectedDate.getFullYear() &&
      sessionDate.getMonth() === selectedDate.getMonth() &&
      sessionDate.getDate() === selectedDate.getDate()
    );
  });

  // Get last 7 days of sleep data
  const last7Days = advancedStats?.period?.sleepByDay || [];
  const daysOfWeek = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  
  // Generate 7-day array starting from 6 days ago
  const getLast7DaysData = () => {
    const result = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayData = last7Days.find(d => d.date === dateStr);
      result.push({
        date: dateStr,
        totalMinutes: dayData?.totalMinutes || 0,
        dayLabel: daysOfWeek[date.getDay()],
        dayNum: date.getDate(),
      });
    }
    return result;
  };

  const last7DaysData = getLast7DaysData();

  // Get sleep data for selected date
  const getSelectedDayStats = () => {
    const selectedDateStr = selectedDate.toISOString().split('T')[0];
    const dayData = last7Days.find(d => d.date === selectedDateStr);
    const totalHours = (dayData?.totalMinutes || 0) / 60;
    
    // Calculate score based on backend formula (0-100, with 14h goal)
    const score = totalHours ? Math.min(Math.round((totalHours / 14) * 100), 100) : 0;
    const scoreStatus = score >= 85 ? 'excellent' : score >= 70 ? 'bon' : 'à_améliorer';
    
    return {
      totalMinutes: dayData?.totalMinutes || 0,
      totalHours,
      score,
      scoreStatus,
    };
  };

  const selectedDayStats = getSelectedDayStats();

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Baby Selector Header */}
        <View style={styles.babyPickerRow}>
          <Text style={styles.babyPickerLabel}>Bébé:</Text>
          <TouchableOpacity 
            style={styles.babyPickerButton}
            onPress={() => setShowBabySelector(true)}
          >
            <Text style={styles.babyPickerButtonText}>
              {selectedBaby?.name || 'Sélectionner un bébé'}
            </Text>
            <Text style={styles.babyPickerArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        {/* Baby Selector Modal */}
        <Modal
          visible={showBabySelector}
          transparent
          animationType="fade"
          onRequestClose={() => setShowBabySelector(false)}
        >
          <TouchableOpacity 
            style={styles.modalOverlay} 
            activeOpacity={1}
            onPress={() => setShowBabySelector(false)}
          >
            <View style={styles.babySelectModal}>
              <Text style={styles.babySelectTitle}>Choisir un bébé</Text>
              {babies.map((baby) => (
                <TouchableOpacity
                  key={baby.id}
                  style={[
                    styles.babySelectItem,
                    selectedBabyId === baby.id && styles.babySelectItemActive,
                  ]}
                  onPress={() => {
                    setSelectedBabyId(baby.id);
                    setShowBabySelector(false);
                  }}
                >
                  <Text style={styles.babySelectItemAvatar}>👶</Text>
                  <View style={styles.babySelectItemInfo}>
                    <Text style={styles.babySelectItemName}>{baby.name}</Text>
                    <Text style={styles.babySelectItemAge}>
                      {baby.birthDate
                        ? `${Math.floor((new Date().getTime() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30))} mois`
                        : '6 months'}
                    </Text>
                  </View>
                  {selectedBabyId === baby.id && (
                    <Text style={styles.babySelectCheckmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Header with Baby Info */}
        {selectedBaby && (
          <View style={styles.headerCard}>
            <View style={styles.babyHeader}>
              <View style={styles.babyAvatar}>
                <Text style={styles.babyAvatarText}>👶</Text>
              </View>
              <View style={styles.babyHeaderInfo}>
                <Text style={styles.babyName}>{selectedBaby.name}</Text>
                <Text style={styles.babyAge}>
                  {selectedBaby.birthDate
                    ? `${Math.floor((new Date().getTime() - new Date(selectedBaby.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30))} mois`
                    : '6 months old'}
                </Text>
              </View>
            </View>
            
            <View style={styles.statusToggleRow}>
              <TouchableOpacity 
                style={[styles.statusToggle, styles.statusToggleSingle]}
                onPress={handleToggleSleep}
                disabled={submitting}
              >
                <Text style={styles.statusToggleIcon}>
                  {isSleeping ? '🌙' : '☀️'}
                </Text>
                <Text style={styles.statusToggleText}>
                  {submitting ? 'Loading...' : (isSleeping ? 'Sleeping' : 'Awake')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {!selectedBaby && (
          <View style={styles.selectorCard}>
            <Text style={styles.selectorLabel}>👶 Sélectionner un bébé</Text>
            <BabySelector
              babies={babies}
              selectedBabyId={selectedBabyId}
              onSelect={setSelectedBabyId}
            />
          </View>
        )}

        {/* Date Navigation */}
        <View style={styles.dateNavigationCard}>
          <TouchableOpacity
            style={styles.dateNavButton}
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() - 1);
              setSelectedDate(newDate);
            }}
          >
            <Text style={styles.dateNavArrow}>◀</Text>
          </TouchableOpacity>

          <View style={styles.dateCenterBox}>
            <Text style={styles.dateLabel}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.dateNavButton}
            onPress={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() + 1);
              setSelectedDate(newDate);
            }}
          >
            <Text style={styles.dateNavArrow}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* Timeline Sessions */}
        <View style={styles.timelineContainer}>
          {todaySessions.length > 0 ? (
            todaySessions.map((session, index) => (
              <View key={`session-${index}-${session.start?.getTime()}`} style={styles.timelineRow}>
                <View style={styles.timelineLine}>
                  <View style={styles.timelineDot} />
                  {index < todaySessions.length - 1 && <View style={styles.timelineConnector} />}
                </View>
                
                <TouchableOpacity 
                  style={styles.sessionCard}
                  onPress={() => handleEditSessionUI(session)}
                  disabled={session.isOngoing}
                >
                  <View style={styles.sessionHeader}>
                    <Text style={styles.sessionIcon}>
                      {session.isOngoing ? '💤' : session.start && (session.start.getHours() >= 20 || session.start.getHours() < 6) ? '🌙' : '☀️'}
                    </Text>
                    <Text style={styles.sessionTime}>
                      {session.start ? session.start.toLocaleTimeString('en-US', { 
                        hour: 'numeric', 
                        minute: '2-digit',
                        hour12: true 
                      }) : 'Invalid Date'}
                      {!session.isOngoing && session.end && (
                        <> → {session.end.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })}</>
                      )}
                    </Text>
                    {!session.isOngoing && session.durationMin && (
                      <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>
                          {Math.floor(session.durationMin / 60)}h{' '}
                          {session.durationMin % 60}m
                        </Text>
                      </View>
                    )}
                  </View>
                  {session.note && (
                    <View style={styles.sessionNote}>
                      <Text style={styles.sessionNoteIcon}>📝</Text>
                      <Text style={styles.sessionNoteText}>{session.note}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Aucune session pour cette journée</Text>
            </View>
          )}
        </View>

        {/* Stats Summary */}
        {stats && (
          <View style={styles.statsSection}>
            {/* Sleep Score */}
            <View style={styles.sleepScoreCard}>
              <View style={styles.scoreContent}>
                <View style={styles.scoreCircle}>
                  <Text style={styles.scoreValue}>
                    {selectedDayStats.score}
                  </Text>
                  <Text style={styles.scoreLabel}>Score</Text>
                </View>
                
                <View style={styles.scoreInfo}>
                  <Text style={styles.scoreTitle}>
                    {selectedDayStats.scoreStatus === 'excellent'
                      ? '🌟 Excellent'
                      : selectedDayStats.scoreStatus === 'bon'
                      ? '😊 Bon'
                      : '⚠️ À améliorer'}
                  </Text>
                  <Text style={styles.scoreDesc}>
                    {selectedDayStats.totalHours.toFixed(1)}h/{14}h (objectif: 14h)
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(((selectedDayStats.totalHours || 0) / 14) * 100, 100)}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>

            {/* Weekly Overview */}
            <View style={styles.weeklyCard}>
              <Text style={styles.weeklyTitle}>📅 Cette semaine</Text>
              
              <View style={styles.chartContainer}>
                <View style={styles.yAxisLabels}>
                  <Text style={styles.yLabel}>14h</Text>
                  <Text style={styles.yLabel}>10h</Text>
                  <Text style={styles.yLabel}>0h</Text>
                </View>

                <View style={styles.barsWrapper}>
                  {last7DaysData.map((day) => {
                    const hours = day.totalMinutes / 60;
                    const heightPercent = Math.min((hours / 14) * 100, 100);
                    const barColor =
                      hours >= 13
                        ? COLORS.primary // #7CB7FF - blue (bon)
                        : hours >= 11
                        ? '#FFD700' // gold (acceptable)
                        : hours > 0
                        ? '#FFB74D' // orange (faible)
                        : '#E8E8E8'; // gray (pas de données)

                    return (
                      <View key={`day-${day.date}`} style={styles.barGroup}>
                        <View style={styles.barContainer}>
                          <View
                            style={[
                              styles.bar,
                              {
                                height: `${heightPercent}%`,
                                backgroundColor: barColor,
                              },
                            ]}
                          />
                        </View>
                        <View style={styles.barLabel}>
                          <Text style={styles.dayName}>{day.dayLabel}</Text>
                          <Text style={styles.dayNumber}>{day.dayNum}</Text>
                          {hours > 0 && (
                            <Text style={styles.barHours}>{hours.toFixed(1)}h</Text>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Legend */}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                  <Text style={styles.legendLabel}>≥13h</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFD700' }]} />
                  <Text style={styles.legendLabel}>11-13h</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFB74D' }]} />
                  <Text style={styles.legendLabel}>{'<11h'}</Text>
                </View>
              </View>

              {/* Analysis & Explanation */}
              <View style={styles.analysisSection}>
                <Text style={styles.analysisTitle}>📊 Analyse de la semaine</Text>
                
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationText}>
                    Le graphique montre les heures de sommeil chaque jour. Les barres bleues indiquent une bonne durée (≥13h), l'or une durée acceptable (11-13h), et l'orange une durée insuffisante (&lt;11h).
                  </Text>
                </View>

                {/* Dynamic Conclusion */}
                <View style={styles.conclusionBox}>
                  {(() => {
                    const totalWeekMinutes = last7DaysData.reduce((sum, day) => sum + day.totalMinutes, 0);
                    const totalWeekHours = totalWeekMinutes / 60;
                    const averageHours = totalWeekHours / 7;
                    const goodDays = last7DaysData.filter(d => (d.totalMinutes / 60) >= 13).length;
                    
                    if (totalWeekHours === 0) {
                      return (
                        <Text style={styles.conclusionText}>
                          ⚠️ Aucune donnée de sommeil enregistrée cette semaine. Commence à ajouter des sessions de sommeil pour voir l'analyse.
                        </Text>
                      );
                    }
                    
                    if (averageHours >= 13) {
                      return (
                        <Text style={styles.conclusionText}>
                          🌟 Excellente semaine! Avec une moyenne de {averageHours.toFixed(1)}h par jour ({totalWeekHours.toFixed(0)}h au total), {goodDays} jours ont atteint l'objectif. Maintiens ce rythme!
                        </Text>
                      );
                    } else if (averageHours >= 11) {
                      return (
                        <Text style={styles.conclusionText}>
                          😊 Bonne semaine. Moyenne de {averageHours.toFixed(1)}h par jour ({totalWeekHours.toFixed(0)}h au total). {goodDays} jour(s) optimal(aux). Essaie d'augmenter légèrement la durée.
                        </Text>
                      );
                    } else {
                      return (
                        <Text style={styles.conclusionText}>
                          ⚠️ Semaine courte. Moyenne de {averageHours.toFixed(1)}h par jour ({totalWeekHours.toFixed(0)}h au total). Augmente progressivement jusqu'à 14h pour une meilleure santé.
                        </Text>
                      );
                    }
                  })()}
                </View>

                {/* Score Explanation */}
                {!stats || selectedDayStats.totalHours === 0 ? (
                  <View style={styles.scoreExplanationBox}>
                    <Text style={styles.scoreExplanationText}>
                      <Text style={{ fontWeight: '700' }}>Pourquoi le score est 0?</Text>
                      {'\n'}
                      {!stats 
                        ? "Aucun bébé sélectionné ou aucune donnée disponible."
                        : "Pas de session de sommeil enregistrée pour ce jour. Ajoute une session pour que le score se calcule."}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        )}

        {/* Insights */}
        {stats && selectedDayStats.totalHours > 0 && (
          <View style={styles.insightsContainer}>
            <View style={styles.insightCard}>
              <View style={styles.insightIcon}>
                <Text style={styles.insightCheckmark}>✓</Text>
              </View>
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Good job! </Text>
                <Text style={styles.insightText}>
                  {selectedDayStats.scoreStatus === 'excellent'
                    ? 'Excellent sleep duration.' 
                    : 'Consistent sleep times noted.'}
                </Text>
              </View>
            </View>

            <View style={styles.tipCard}>
              <View style={styles.tipIconBox}>
                <Text style={styles.tipIcon}>💡</Text>
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Tip: </Text>
                <Text style={styles.tipText}>
                  Keep a consistent bedtime routine for better sleep.
                </Text>
              </View>
              <Text style={styles.tipEmoji}>🛏️</Text>
            </View>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Edit Modal */}
      <EditSleepSessionModal
        visible={editModalVisible}
        session={editingSession}
        onClose={() => setEditModalVisible(false)}
        onSave={handleSaveEdit}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBg,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: 14,
    color: COLORS.gray,
  },
  headerCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.large,
  },
  babyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  babyAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF8DC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  babyAvatarText: {
    fontSize: 32,
  },
  babyHeaderInfo: {
    flex: 1,
  },
  babyName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 2,
  },
  babyAge: {
    fontSize: 14,
    color: COLORS.gray,
  },
  statusToggleRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  statusToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  statusToggleSingle: {
    backgroundColor: '#C5DEFF',
  },
  statusToggleActive: {
    backgroundColor: '#C5DEFF',
  },
  statusToggleIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  statusToggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.dark,
  },
  statusToggleTextActive: {
    color: COLORS.dark,
  },
  babyPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  babyPickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
  },
  babyPickerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.lg,
    ...SHADOWS.medium,
  },
  babyPickerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
  },
  babyPickerArrow: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  babySelectModal: {
    width: '85%',
    backgroundColor: COLORS.lightBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.large,
  },
  babySelectTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: SPACING.lg,
  },
  babySelectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(124,183,255,0.05)',
  },
  babySelectItemActive: {
    backgroundColor: COLORS.glassLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  babySelectItemAvatar: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  babySelectItemInfo: {
    flex: 1,
  },
  babySelectItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.dark,
  },
  babySelectItemAge: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
  babySelectCheckmark: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '700',
  },
  selectorCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.md,
    ...SHADOWS.large,
  },
  selectorLabel: {
    ...TYPOGRAPHY.cardLabel,
    marginBottom: SPACING.md,
  },
  dateNavigationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  dateNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNavArrow: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '700',
  },
  dateCenterBox: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
  },
  timelineContainer: {
    marginBottom: SPACING.lg,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  timelineLine: {
    width: 30,
    alignItems: 'center',
    paddingTop: 8,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#C5DEFF',
    borderWidth: 3,
    borderColor: COLORS.lightBg,
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E8FF',
    marginTop: 4,
  },
  sessionCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.medium,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  sessionIcon: {
    fontSize: 18,
    marginRight: SPACING.sm,
  },
  sessionTime: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.dark,
    flex: 1,
  },
  durationBadge: {
    backgroundColor: '#C5DEFF',
    borderRadius: RADIUS.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginLeft: SPACING.sm,
  },
  durationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5A7FA8',
  },
  sessionNote: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  sessionNoteIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  sessionNoteText: {
    fontSize: 13,
    color: COLORS.gray,
    flex: 1,
  },
  emptyState: {
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  statsSection: {
    marginBottom: SPACING.lg,
    gap: SPACING.lg,
  },
  sleepScoreCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.large,
  },
  scoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#C5DEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.lg,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.dark,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 4,
  },
  scoreDesc: {
    fontSize: 13,
    color: COLORS.gray,
  },
  progressBarContainer: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  weeklyCard: {
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  weeklyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: SPACING.md,
  },
  chartContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  yAxisLabels: {
    justifyContent: 'space-between',
    paddingRight: SPACING.md,
    alignItems: 'flex-end',
    height: 200,
  },
  yLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.gray,
  },
  barsWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 200,
    paddingBottom: SPACING.sm,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 2,
  },
  barContainer: {
    width: '80%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: RADIUS.sm,
    minHeight: 4,
  },
  barLabel: {
    alignItems: 'center',
    marginTop: SPACING.sm,
    width: '100%',
  },
  dayName: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.dark,
  },
  dayNumber: {
    fontSize: 9,
    color: COLORS.gray,
  },
  barHours: {
    fontSize: 8,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(124,183,255,0.2)',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 11,
    color: COLORS.gray,
    fontWeight: '500',
  },
  weeklyBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 100,
    gap: SPACING.sm,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.gray,
    marginTop: 6,
  },
  analysisSection: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  explanationBox: {
    backgroundColor: 'rgba(197,222,255,0.15)',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  explanationText: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 18,
  },
  conclusionBox: {
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  conclusionText: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 18,
    fontWeight: '500',
  },
  scoreExplanationBox: {
    backgroundColor: 'rgba(255,107,107,0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  scoreExplanationText: {
    fontSize: 12,
    color: COLORS.dark,
    lineHeight: 16,
  },
  insightsContainer: {
    marginBottom: SPACING.xl,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(197,222,255,0.3)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  insightIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C5DEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  insightCheckmark: {
    fontSize: 14,
    color: '#5A7FA8',
    fontWeight: '700',
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.dark,
  },
  insightText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,248,220,0.8)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  tipIconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  tipIcon: {
    fontSize: 20,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B7355',
  },
  tipText: {
    fontSize: 14,
    color: '#8B7355',
  },
  tipEmoji: {
    fontSize: 24,
    marginLeft: SPACING.sm,
  },
  bottomSpacer: {
    height: 40,
  },
});

export default SleepEventsScreen;
