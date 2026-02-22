import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSleepData } from '../hooks/useSleepData';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SPACING, RADIUS } from '../theme';

type Period = 7 | 14 | 30;

const PERIODS = [
  { id: 7 as Period, label: '7 jours' },
  { id: 14 as Period, label: '14 jours' },
  { id: 30 as Period, label: '30 jours' },
];

const BAR_COLORS = ['#C5A8FF', '#A8E6A1', '#A8CFFF', '#FFC9A8', '#D4A8FF', '#FFEBA8', '#FFB8D1'];

// Helper: Format duration
const formatDuration = (minutes: number): string => {
  if (minutes < 1) return '< 1 min';
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  }
  return `${mins} min`;
};

// Helper: Get day name
const getDayName = (date: Date): string => {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  return days[date.getDay()];
};

const SleepStatsScreen: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>(7);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showBabySelector, setShowBabySelector] = useState(false);
  
  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    sessions,
  } = useSleepData();

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  // === CALCULS DYNAMIQUES ===
  
  // 1. Filtrer les sessions pour la période sélectionnée
  const periodStats = useMemo(() => {
    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setDate(now.getDate() - selectedPeriod);
    periodStart.setHours(0, 0, 0, 0);

    const periodSessions = sessions.filter(s => {
      if (s.isOngoing) return false; // Ignorer sessions en cours
      return s.start >= periodStart;
    });

    if (periodSessions.length === 0) {
      return {
        totalSleepMinutes: 0,
        numberOfDays: selectedPeriod,
        averageSleepPerDay: 0,
        sessionsCount: 0,
        longestSession: 0,
        averageSessionDuration: 0,
        dailyData: [],
      };
    }

    const totalSleepMinutes = periodSessions.reduce((sum, s) => sum + (s.durationMin || 0), 0);
    const sessionsCount = periodSessions.length;
    const numberOfDays = selectedPeriod;
    const averageSleepPerDay = totalSleepMinutes / numberOfDays;
    const longestSession = Math.max(...periodSessions.map(s => s.durationMin || 0));
    const averageSessionDuration = totalSleepMinutes / sessionsCount;

    // Fractionner les sessions qui traversent minuit
    const splitSessions: Array<{ date: string; minutes: number }> = [];
    
    periodSessions.forEach(s => {
      if (!s.end) return; // Ignorer les sessions en cours
      
      const startDate = new Date(s.start);
      const endDate = new Date(s.end);
      const startDayKey = startDate.toISOString().split('T')[0];
      const endDayKey = endDate.toISOString().split('T')[0];

      if (startDayKey === endDayKey) {
        // Session simple (meme jour)
        splitSessions.push({
          date: startDayKey,
          minutes: s.durationMin || 0,
        });
      } else {
        // Session traverse minuit - fractionner
        const endOfStartDay = new Date(startDate);
        endOfStartDay.setHours(23, 59, 59, 999);

        const minutesBeforeMidnight = (endOfStartDay.getTime() - startDate.getTime()) / 60000;
        const minutesAfterMidnight = (endDate.getTime() - new Date(endDate).setHours(0, 0, 0, 0)) / 60000;

        splitSessions.push({
          date: startDayKey,
          minutes: minutesBeforeMidnight,
        });
        splitSessions.push({
          date: endDayKey,
          minutes: minutesAfterMidnight,
        });
      }
    });

    // Grouper par jour pour le graphique
    const dailyMap: Record<string, number> = {};
    
    for (let i = selectedPeriod - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyMap[key] = 0;
    }

    splitSessions.forEach(s => {
      if (dailyMap[s.date] !== undefined) {
        dailyMap[s.date] += s.minutes;
      }
    });

    const dailyData = Object.entries(dailyMap).map(([dateStr, minutes]) => ({
      date: new Date(dateStr),
      minutes,
    }));

    return {
      totalSleepMinutes,
      numberOfDays,
      averageSleepPerDay,
      sessionsCount,
      longestSession,
      averageSessionDuration,
      dailyData,
    };
  }, [sessions, selectedPeriod]);

  // 2. Calculer la période précédente pour la tendance
  const previousPeriodStats = useMemo(() => {
    const now = new Date();
    const previousStart = new Date(now);
    previousStart.setDate(now.getDate() - (selectedPeriod * 2));
    previousStart.setHours(0, 0, 0, 0);

    const previousEnd = new Date(now);
    previousEnd.setDate(now.getDate() - selectedPeriod);
    previousEnd.setHours(23, 59, 59, 999);

    const previousSessions = sessions.filter(s => {
      if (s.isOngoing) return false;
      return s.start >= previousStart && s.start <= previousEnd;
    });

    if (previousSessions.length === 0) return { averageSleepPerDay: 0 };

    const totalMinutes = previousSessions.reduce((sum, s) => sum + (s.durationMin || 0), 0);
    return {
      averageSleepPerDay: totalMinutes / selectedPeriod,
    };
  }, [sessions, selectedPeriod]);

  // 3. Calculer la tendance
  const trend = useMemo(() => {
    if (previousPeriodStats.averageSleepPerDay === 0) {
      return { icon: '→', text: 'Période de référence insuffisante', color: '#999' };
    }

    const diff = periodStats.averageSleepPerDay - previousPeriodStats.averageSleepPerDay;
    const percentChange = (diff / previousPeriodStats.averageSleepPerDay) * 100;

    if (percentChange > 10) {
      return { icon: '↗︎', text: 'Au-dessus de sa moyenne habituelle', color: '#7CB7FF' };
    } else if (percentChange < -10) {
      return { icon: '↘︎', text: 'En dessous de sa moyenne habituelle', color: '#FFA07A' };
    } else {
      return { icon: '→', text: 'Stable par rapport à la période précédente', color: '#7CB7FF' };
    }
  }, [periodStats, previousPeriodStats]);

  // 4. Générer observations intelligentes
  const observation = useMemo(() => {
    if (periodStats.sessionsCount === 0) {
      return { icon: '📊', label: 'Pas encore de donnees', text: 'Commencez a enregistrer le sommeil pour voir les tendances.' };
    }

    // Vérifier amélioration
    if (previousPeriodStats.averageSleepPerDay > 0) {
      const improvement = periodStats.averageSleepPerDay - previousPeriodStats.averageSleepPerDay;
      if (improvement > 30) {
        return { icon: '🌟', label: 'Progres encourageants', text: 'Le sommeil progresse progressivement.' };
      }
    }

    // Vérifier régularité
    const dailyVariance = periodStats.dailyData.reduce((sum, day, idx) => {
      if (idx === 0) return 0;
      return sum + Math.abs(day.minutes - periodStats.dailyData[idx - 1].minutes);
    }, 0) / (periodStats.dailyData.length - 1);

    if (dailyVariance < 60) {
      return { icon: '⏰', label: 'Regularite', text: 'Une routine stable facilite l endormissement.' };
    }

    // Message par défaut rassurant
    return { icon: '💙', label: 'Tout va bien', text: 'Des variations sont normales a cet age.' };
  }, [periodStats, previousPeriodStats]);

  // 5. Âge du bébé
  const getAgeInMonths = () => {
    if (!selectedBaby?.birthDate) return '';
    const birth = new Date(selectedBaby.birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    return months;
  };

  // 6. Calculer hauteur max pour le graphique
  const maxDailyMinutes = Math.max(...periodStats.dailyData.map(d => d.minutes), 1);
  const yAxisMax = 1440; // 24 heures en minutes

  // 7. Calculer les semaines pour la vue 30 jours
  const weeksData = useMemo(() => {
    if (selectedPeriod !== 30) return [];

    const weeks = [];
    const now = new Date();
    
    for (let w = 0; w < 4; w++) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (30 - (w * 7)));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const weekSessions = sessions.filter(s => {
        if (s.isOngoing) return false;
        return s.start >= weekStart && s.start <= weekEnd;
      });

      const totalMinutes = weekSessions.reduce((sum, s) => sum + (s.durationMin || 0), 0);
      const daysCount = 7;
      const avgPerDay = totalMinutes / daysCount;

      // Grouper par jour dans la semaine
      const dailyMap: Record<string, number> = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        const key = d.toISOString().split('T')[0];
        dailyMap[key] = 0;
      }

      weekSessions.forEach(s => {
        const key = s.start.toISOString().split('T')[0];
        if (dailyMap[key] !== undefined) {
          dailyMap[key] += s.durationMin || 0;
        }
      });

      const dailyData = Object.entries(dailyMap).map(([dateStr, minutes]) => ({
        date: new Date(dateStr),
        minutes,
      }));

      // Format dates
      const formatDateRange = (start: Date, end: Date) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const startDay = start.getDate();
        const endDay = end.getDate();
        const startMonth = months[start.getMonth()];
        const endMonth = months[end.getMonth()];
        
        if (start.getMonth() === end.getMonth()) {
          return `${startDay} - ${endDay} ${startMonth}`;
        } else {
          return `${startDay} ${startMonth} - ${endDay} ${endMonth}`;
        }
      };

      weeks.push({
        number: w + 1,
        dateRange: formatDateRange(weekStart, weekEnd),
        avgPerDay,
        dailyData,
      });
    }

    return weeks;
  }, [sessions, selectedPeriod]);

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>📊</Text>
          </View>
          <Text style={styles.headerTitle}>Statistiques</Text>
          <Text style={styles.headerSubtitle}>Suivez les tendances de sommeil</Text>
        </View>

        {/* Baby Stats Card - DYNAMIQUE */}
        {selectedBaby && (
          <View style={styles.babyStatsCard}>
            <View style={styles.babyStatsHeader}>
              <View style={styles.babyAvatarContainer}>
                <Text style={styles.babyAvatar}>😴💤</Text>
              </View>
              <View style={styles.babyStatsInfo}>
                <Text style={styles.babyName}>
                  {selectedBaby.name} - {getAgeInMonths()} mois
                </Text>
                <Text style={styles.sleepSummary}>
                  💤 {selectedBaby.name} dort en moyenne
                </Text>
                <Text style={styles.sleepValue}>
                  {formatDuration(periodStats.averageSleepPerDay)} par jour
                </Text>
                <Text style={[styles.trendIndicator, { color: trend.color }]}>
                  {trend.icon} {trend.text}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Selectors */}
        <View style={styles.selectorsCard}>
          <View style={styles.selectorRow}>
            <TouchableOpacity 
              style={styles.babySelector}
              onPress={() => setShowBabySelector(true)}
            >
              <Text style={styles.babySelectorIcon}>👶</Text>
              <Text style={styles.babySelectorText}>
                {selectedBaby ? selectedBaby.name : 'Bébé'} ›
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.periodPills}>
            {PERIODS.map((period) => (
              <TouchableOpacity
                key={period.id}
                style={[
                  styles.pill,
                  selectedPeriod === period.id && styles.pillActive,
                ]}
                onPress={() => setSelectedPeriod(period.id)}
              >
                <Text
                  style={[
                    styles.pillText,
                    selectedPeriod === period.id && styles.pillTextActive,
                  ]}
                >
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Graph Card - DYNAMIQUE */}
        <View style={styles.graphCard}>
          {selectedPeriod === 7 && (
            <>
              <Text style={styles.graphTitle}>7 jours</Text>
              
              {periodStats.sessionsCount > 0 ? (
                <>
                  <View style={styles.chartContainer}>
                    <View style={styles.yAxis}>
                      <Text style={styles.yLabel}>{Math.round(yAxisMax / 60)}h</Text>
                      <Text style={styles.yLabel}>{Math.round(yAxisMax / 120)}h</Text>
                      <Text style={styles.yLabel}>0h</Text>
                    </View>

                    <View style={styles.barsContainer}>
                      {periodStats.dailyData.map((dayData, index) => {
                        const heightPercent = yAxisMax > 0 ? (dayData.minutes / yAxisMax) * 100 : 0;
                        const color = BAR_COLORS[index % BAR_COLORS.length];
                        
                        return (
                          <View key={index} style={styles.barColumn}>
                            <View style={styles.barWrapper}>
                              <View 
                                style={[
                                  styles.bar, 
                                  { 
                                    height: `${Math.max(heightPercent, 5)}%`, 
                                    backgroundColor: color 
                                  }
                                ]} 
                              />
                            </View>
                            <Text style={styles.barLabel}>{getDayName(dayData.date)}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>

                  <Text style={styles.chartExplanation}>
                    Chaque barre represente le total de sommeil enregistre pour la journee.
                  </Text>
                </>
              ) : (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>
                    Aucune donnee disponible
                  </Text>
                </View>
              )}
            </>
          )}

          {selectedPeriod === 14 && (
            <>
              <Text style={styles.graphTitle}>Sur 14 jours</Text>
              
              {periodStats.sessionsCount > 0 ? (
                <>
                  <View style={styles.summaryBox}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Moyenne:</Text>
                      <Text style={styles.summaryValue}>
                        {formatDuration(periodStats.averageSleepPerDay)} / jour
                      </Text>
                    </View>
                    
                    <View style={styles.summaryRow}>
                      <Text style={styles.trendComparison}>
                        {trend.icon} {trend.text}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.insightBox}>
                    <Text style={styles.insightIcon}>✓</Text>
                    <Text style={styles.insightText}>
                      Ces donnees montrent une tendance, pas une performance
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>
                    Aucune donnee disponible
                  </Text>
                </View>
              )}
            </>
          )}

          {selectedPeriod === 30 && (
            <>
              <Text style={styles.graphTitle}>30 jours</Text>
              
              {periodStats.sessionsCount > 0 ? (
                <ScrollView style={styles.weeksContainer}>
                  {weeksData.map((week) => {
                    const weekYAxisMax = 1440; // 24 heures en minutes
                    
                    return (
                      <View key={week.number} style={styles.weekCard}>
                        <View style={styles.weekHeader}>
                          <Text style={styles.weekTitle}>Semaine {week.number}</Text>
                          <Text style={styles.weekDates}>{week.dateRange}</Text>
                        </View>
                        
                        <View style={styles.weekAverage}>
                          <Text style={styles.weekAverageValue}>
                            {formatDuration(week.avgPerDay)} / jour
                          </Text>
                        </View>

                        <View style={styles.weekChartWrapper}>
                          <View style={styles.miniYAxis}>
                            <Text style={styles.miniYLabel}>24h</Text>
                            <Text style={styles.miniYLabel}>12h</Text>
                            <Text style={styles.miniYLabel}>0h</Text>
                          </View>

                          <View style={styles.miniChartContainer}>
                            {week.dailyData.map((dayData, idx) => {
                              const heightPercent = weekYAxisMax > 0 ? (dayData.minutes / weekYAxisMax) * 100 : 0;
                              const color = BAR_COLORS[idx % BAR_COLORS.length];
                              
                              return (
                                <View key={idx} style={styles.miniBarColumn}>
                                  <View style={styles.miniBarWrapper}>
                                    <View 
                                      style={[
                                        styles.miniBar, 
                                        { 
                                          height: `${Math.max(heightPercent, 15)}%`,
                                          backgroundColor: color
                                        }
                                      ]} 
                                    />
                                  </View>
                                  <Text style={styles.miniBarLabel}>{getDayName(dayData.date)}</Text>
                                </View>
                              );
                            })}
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              ) : (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>
                    Aucune donnee disponible
                  </Text>
                </View>
              )}
            </>
          )}

          <TouchableOpacity 
            style={styles.detailsButton}
            onPress={() => setShowDetailsModal(true)}
          >
            <Text style={styles.detailsButtonText}>Voir les statistiques detaillees ›</Text>
          </TouchableOpacity>
        </View>

        {/* Observations & Conseils - DYNAMIQUE */}
        <View style={styles.observationsCard}>
          <Text style={styles.observationsTitle}>💡 Observations & conseils</Text>
          
          <View style={styles.observationItem}>
            <Text style={styles.obsIcon}>{observation.icon}</Text>
            <View style={styles.obsContent}>
              <Text style={styles.obsLabel}>{observation.label}</Text>
              <Text style={styles.obsText}>{observation.text}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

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
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Sélectionner un bébé</Text>
            {babies.map(baby => (
              <TouchableOpacity
                key={baby.id}
                style={[
                  styles.babyItem,
                  baby.id === selectedBabyId && styles.babyItemSelected
                ]}
                onPress={() => {
                  setSelectedBabyId(baby.id);
                  setShowBabySelector(false);
                }}
              >
                <Text style={styles.babyItemText}>{baby.name}</Text>
                {baby.id === selectedBabyId && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Details Modal */}
      <Modal
        visible={showDetailsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.detailsModalOverlay}>
          <View style={styles.detailsModalContent}>
            <View style={styles.detailsHeader}>
              <Text style={styles.detailsTitle}>Statistiques détaillées</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.detailsScroll}>
              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Période de {selectedPeriod} jours</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Nombre total de sessions</Text>
                  <Text style={styles.detailValue}>{periodStats.sessionsCount}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Durée moyenne par session</Text>
                  <Text style={styles.detailValue}>
                    {formatDuration(periodStats.averageSessionDuration)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Session la plus longue</Text>
                  <Text style={styles.detailValue}>
                    {formatDuration(periodStats.longestSession)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total de sommeil</Text>
                  <Text style={styles.detailValue}>
                    {formatDuration(periodStats.totalSleepMinutes)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Moyenne par jour</Text>
                  <Text style={styles.detailValue}>
                    {formatDuration(periodStats.averageSleepPerDay)}
                  </Text>
                </View>
              </View>

              {previousPeriodStats.averageSleepPerDay > 0 && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Comparaison</Text>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Période précédente</Text>
                    <Text style={styles.detailValue}>
                      {formatDuration(previousPeriodStats.averageSleepPerDay)}/jour
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Évolution</Text>
                    <Text style={[styles.detailValue, { color: trend.color }]}>
                      {trend.icon} {trend.text}
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EBFF',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  headerIcon: {
    marginBottom: SPACING.sm,
  },
  headerEmoji: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  babyStatsCard: {
    backgroundColor: 'rgba(197, 222, 255, 0.4)',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    borderWidth: 2,
    borderColor: 'rgba(156, 111, 222, 0.15)',
    shadowColor: '#9C6FDE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  babyStatsHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.lg,
  },
  babyAvatarContainer: {
    alignItems: 'center',
  },
  babyAvatar: {
    fontSize: 48,
  },
  babyStatsInfo: {
    flex: 1,
  },
  babyName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.sm,
  },
  sleepSummary: {
    fontSize: 14,
    color: '#555',
    marginBottom: SPACING.xs,
  },
  sleepValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.sm,
  },
  trendIndicator: {
    fontSize: 12,
    fontWeight: '500',
  },
  selectorsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  selectorRow: {
    marginBottom: SPACING.lg,
  },
  babySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(156, 111, 222, 0.1)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  babySelectorIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  babySelectorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9C6FDE',
  },
  periodPills: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  pill: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(156, 111, 222, 0.1)',
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: '#9C6FDE',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9C6FDE',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  graphCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  graphTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.lg,
  },
  chartContainer: {
    flexDirection: 'row',
    height: 200,
    marginBottom: SPACING.lg,
    paddingRight: SPACING.lg,
  },
  yAxis: {
    width: 50,
    justifyContent: 'space-between',
    paddingVertical: SPACING.lg,
    marginRight: SPACING.sm,
  },
  yLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingLeft: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  barColumn: {
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
    minWidth: 35,
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '70%',
    borderRadius: RADIUS.sm,
    minHeight: 8,
  },
  barLabel: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  detailsButton: {
    backgroundColor: 'rgba(156, 111, 222, 0.1)',
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  detailsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9C6FDE',
  },
  observationsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  observationsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.lg,
  },
  observationItem: {
    backgroundColor: 'rgba(156, 111, 222, 0.05)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(156, 111, 222, 0.1)',
  },
  obsIcon: {
    fontSize: 20,
    marginRight: SPACING.md,
    marginTop: SPACING.xs,
  },
  obsContent: {
    flex: 1,
  },
  obsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: SPACING.xs,
  },
  obsText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  chartExplanation: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: SPACING.md,
    fontStyle: 'italic',
  },
  noDataContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  // 14 jours styles
  summaryBox: {
    backgroundColor: 'rgba(156, 111, 222, 0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  summaryRow: {
    marginBottom: SPACING.md,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: SPACING.xs,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  trendComparison: {
    fontSize: 13,
    color: '#7CB7FF',
    fontWeight: '500',
  },
  insightBox: {
    backgroundColor: 'rgba(124, 183, 255, 0.1)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  insightIcon: {
    fontSize: 18,
    color: '#7CB7FF',
    fontWeight: '700',
  },
  insightText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
    lineHeight: 18,
  },
  // 30 jours styles
  weeksContainer: {
    marginBottom: SPACING.lg,
  },
  weekCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(156, 111, 222, 0.1)',
  },
  weekHeader: {
    marginBottom: SPACING.md,
  },
  weekTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  weekDates: {
    fontSize: 12,
    color: '#999',
    marginTop: SPACING.xs,
  },
  weekAverage: {
    marginBottom: SPACING.lg,
  },
  weekAverageValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#9C6FDE',
  },
  miniChartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 90,
    gap: SPACING.xs,
  },
  weekChartWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: SPACING.lg,
    height: 140,
  },
  miniYAxis: {
    width: 40,
    height: '100%',
    justifyContent: 'space-between',
    paddingRight: SPACING.xs,
    paddingVertical: SPACING.sm,
  },
  miniYLabel: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  miniChartContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: '100%',
    paddingHorizontal: SPACING.sm,
  },
  miniBarColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    gap: SPACING.xs,
  },
  miniBarWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  miniBar: {
    width: '60%',
    borderRadius: RADIUS.sm,
    minHeight: 8,
  },
  miniBarLabel: {
    fontSize: 9,
    color: '#999',
    fontWeight: '500',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '80%',
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  babyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    backgroundColor: 'rgba(156, 111, 222, 0.05)',
  },
  babyItemSelected: {
    backgroundColor: 'rgba(156, 111, 222, 0.15)',
  },
  babyItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  checkmark: {
    fontSize: 18,
    color: '#9C6FDE',
  },
  detailsModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  detailsModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACING.lg,
    maxHeight: '80%',
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
    fontWeight: '300',
  },
  detailsScroll: {
    paddingHorizontal: SPACING.xl,
  },
  detailSection: {
    marginTop: SPACING.xl,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: SPACING.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D2D2D',
    textAlign: 'right',
  },
});

export default SleepStatsScreen;