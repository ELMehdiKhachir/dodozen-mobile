import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSleepData } from '../hooks/useSleepData';
import {
  getEvolutionMetrics,
  formatDuration,
  calculateVariance,
} from '../api/sleep-evolution.api';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SHADOWS, SPACING, RADIUS } from '../theme';

type PeriodType = 7 | 14 | 30;

const screenWidth = Dimensions.get('window').width;

export default function EvolutionScreen() {
  const { babies, selectedBabyId, setSelectedBabyId } = useSleepData();
  const [period, setPeriod] = useState<PeriodType>(30);

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['evolutionMetrics', selectedBabyId, period],
    queryFn: () => getEvolutionMetrics(selectedBabyId, period),
    enabled: selectedBabyId > 0,
  });

  // Determine progression message
  const getProgressionMessage = () => {
    if (!metrics) return null;

    if (metrics.delta > 15) {
      return {
        title: '📈 Le sommeil progresse',
        subtitle: `+${Math.abs(metrics.delta)} min en moyenne par jour`,
        color: '#A8E6A1',
        tone: 'positive',
      };
    } else if (metrics.delta > -15) {
      return {
        title: '😴 Rythme stable',
        subtitle: 'Le sommeil reste constant',
        color: '#A8CFFF',
        tone: 'stable',
      };
    } else {
      return {
        title: '🌙 Léger changement',
        subtitle: `${Math.abs(metrics.delta)} min de moins par jour`,
        color: '#FFC9A8',
        tone: 'neutral',
      };
    }
  };

  // Generate observation text
  const getObservation = () => {
    if (!metrics) return null;

    if (metrics.delta > 20) {
      return 'Les ajustements au rythme semblent porter leurs fruits.';
    } else if (metrics.delta > 0) {
      return 'Une tendance positive se dessine progressivement.';
    } else if (metrics.delta > -20) {
      return 'Le rythme reste cohérent ces dernières semaines.';
    } else {
      return 'Des variations sont normales et font partie de la croissance.';
    }
  };

  // Generate chart points
  const getChartData = () => {
    if (!metrics || !metrics.weeklyData || metrics.weeklyData.length === 0) {
      return [];
    }

    const maxValue = Math.max(
      ...metrics.weeklyData.map(w => w.averageMinutes),
      480 // Min Y-axis value (8 hours)
    );

    return metrics.weeklyData.map((week, idx) => {
      // Format date to show week range: "10-16 Feb"
      const startDate = new Date(week.weekStart);
      const endDate = new Date(week.weekEnd);
      const startDay = startDate.getDate();
      const endDay = endDate.getDate();
      const monthShort = startDate.toLocaleDateString('fr-FR', { month: 'short' });
      
      return {
        x: idx,
        y: week.averageMinutes,
        yPercent: (week.averageMinutes / maxValue) * 100,
        label: `${startDay}-${endDay} ${monthShort}`,
      };
    });
  };

  if (babies.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <BackgroundBubbles />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👶</Text>
            <Text style={styles.emptyTitle}>Aucun bébé</Text>
            <Text style={styles.emptyText}>Créez un profil pour suivre l'évolution</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const progressionMsg = getProgressionMessage();
  const observation = getObservation();
  const chartData = getChartData();

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Évolution</Text>
          <Text style={styles.headerSubtitle}>du sommeil de {selectedBaby?.name || 'bébé'}</Text>
        </View>

        {/* Baby Selector */}
        {babies.length > 1 && (
          <View style={styles.babySelector}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {babies.map(baby => (
                <TouchableOpacity
                  key={baby.id}
                  style={[
                    styles.babyTab,
                    selectedBabyId === baby.id && styles.babyTabActive,
                  ]}
                  onPress={() => setSelectedBabyId(baby.id)}
                >
                  <Text style={styles.babyTabEmoji}>👶</Text>
                  <Text
                    style={[
                      styles.babyTabName,
                      selectedBabyId === baby.id && styles.babyTabNameActive,
                    ]}
                  >
                    {baby.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {[7, 14, 30].map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.periodPill, period === p && styles.periodPillActive]}
              onPress={() => setPeriod(p as PeriodType)}
            >
              <Text
                style={[
                  styles.periodPillText,
                  period === p && styles.periodPillTextActive,
                ]}
              >
                {p}j
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Loading State */}
        {isLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#9C6FDE" />
          </View>
        ) : metrics ? (
          <>
            {/* Progression Hero Card */}
            {progressionMsg && (
              <View
                style={[
                  styles.progressionCard,
                  { backgroundColor: `${progressionMsg.color}20` },
                ]}
              >
                <Text style={styles.progressionTitle}>{progressionMsg.title}</Text>
                <Text style={styles.progressionSubtitle}>{progressionMsg.subtitle}</Text>
                <View
                  style={[
                    styles.progressionBar,
                    { backgroundColor: progressionMsg.color },
                  ]}
                />
              </View>
            )}

            {/* Observation Block */}
            <View style={styles.observationCard}>
              <Text style={styles.observationIcon}>💭</Text>
              <Text style={styles.observationText}>{observation}</Text>
            </View>

            {/* Chart */}
            {chartData.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Évolution sur {period} jours</Text>
                
                <View style={styles.chart}>
                  <View style={styles.yAxis}>
                    {[100, 75, 50, 25, 0].map((percent) => (
                      <View key={percent} style={{ height: '20%', justifyContent: 'flex-start' }}>
                        <Text style={styles.yLabel}>
                          {Math.round(
                            (percent / 100) * Math.max(...chartData.map(d => d.y)) / 60
                          )}h
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.graphContainer}>
                    {chartData.map((point, idx) => (
                      <View key={idx} style={styles.chartPoint}>
                        <View
                          style={[
                            styles.chartBar,
                            {
                              height: `${point.yPercent}%`,
                              backgroundColor:
                                idx === chartData.length - 1 ? '#9C6FDE' : '#D4A8FF',
                            },
                          ]}
                        >
                          <Text style={styles.chartBarValue}>
                            {Math.round(point.y / 60)}h {point.y % 60}min
                          </Text>
                        </View>
                        <Text style={styles.chartLabel}>{point.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <Text style={styles.chartCaption}>
                  Cette courbe montre l'évolution moyenne sur la période.
                </Text>
              </View>
            )}

            {/* Key Indicators */}
            <View style={styles.indicatorsSection}>
              <Text style={styles.indicatorsTitle}>Indicateurs clés</Text>

              <View style={styles.indicatorGrid}>
                {/* Average Sleep */}
                <View style={styles.indicator}>
                  <Text style={styles.indicatorIcon}>😴</Text>
                  <Text style={styles.indicatorLabel}>Moyenne/jour</Text>
                  <Text style={styles.indicatorValue}>{formatDuration(metrics.averageCurrent)}</Text>
                  <Text style={styles.indicatorDelta}>
                    {metrics.delta >= 0 ? '+' : ''}
                    {formatDuration(metrics.delta)}
                  </Text>
                </View>

                {/* Regularity */}
                <View style={styles.indicator}>
                  <Text style={styles.indicatorIcon}>🕐</Text>
                  <Text style={styles.indicatorLabel}>Régularité</Text>
                  <Text style={styles.indicatorValue}>
                    {metrics.regularityVariance < 20
                      ? 'Excellente'
                      : metrics.regularityVariance < 40
                      ? 'Bonne'
                      : 'Variable'}
                  </Text>
                </View>

                {/* First/Last Wake */}
                <View style={styles.indicator}>
                  <Text style={styles.indicatorIcon}>🌙</Text>
                  <Text style={styles.indicatorLabel}>Rythme</Text>
                  <Text style={styles.indicatorValue}>
                    {metrics.averageFirstWakeTime}
                  </Text>
                  <Text style={styles.indicatorSecondary}>
                    coucher: {metrics.averageLastWakeTime}
                  </Text>
                </View>
              </View>
            </View>

            {/* Key Moments */}
            {metrics.keyMoments && metrics.keyMoments.length > 0 && (
              <View style={styles.momentsCard}>
                <Text style={styles.momentsTitle}>Moments clés</Text>
                {metrics.keyMoments.map((moment, idx) => (
                  <View key={idx} style={styles.momentItem}>
                    <View style={styles.momentDot} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.momentDate}>
                        {new Date(moment.date).toLocaleDateString('fr-FR')}
                      </Text>
                      <Text style={styles.momentTitle}>{moment.title}</Text>
                      <Text style={styles.momentDescription}>{moment.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Closing Message */}
            <View style={styles.closingCard}>
              <Text style={styles.closingText}>
                Chaque enfant évolue à son rythme.{'\n'}
                Ces données servent à observer, pas à évaluer.
              </Text>
            </View>
          </>
        ) : null}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EBFF',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: SPACING.xs,
  },
  babySelector: {
    marginBottom: SPACING.lg,
  },
  babyTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginRight: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    borderWidth: 1.5,
    borderColor: 'rgba(156, 111, 222, 0.2)',
  },
  babyTabActive: {
    backgroundColor: '#9C6FDE',
    borderColor: '#9C6FDE',
  },
  babyTabEmoji: {
    fontSize: 16,
  },
  babyTabName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  babyTabNameActive: {
    color: '#FFFFFF',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
    justifyContent: 'center',
  },
  periodPill: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1.5,
    borderColor: '#DDD',
  },
  periodPillActive: {
    backgroundColor: '#9C6FDE',
    borderColor: '#9C6FDE',
  },
  periodPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  periodPillTextActive: {
    color: '#FFFFFF',
  },
  loadingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    paddingVertical: 50,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  progressionCard: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(156, 111, 222, 0.2)',
  },
  progressionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.xs,
  },
  progressionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: SPACING.md,
  },
  progressionBar: {
    height: 4,
    borderRadius: 2,
    opacity: 0.6,
  },
  observationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
    ...SHADOWS.medium,
  },
  observationIcon: {
    fontSize: 24,
  },
  observationText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontWeight: '500',
  },
  chartCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.lg,
  },
  chart: {
    flexDirection: 'row',
    height: 180,
    marginBottom: SPACING.md,
    alignItems: 'flex-end',
  },
  yAxis: {
    width: 40,
    justifyContent: 'space-between',
    paddingRight: SPACING.sm,
  },
  yLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  graphContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingLeft: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  chartPoint: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  chartBar: {
    width: '50%',
    borderRadius: RADIUS.sm,
    minHeight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  chartBarValue: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  chartLabel: {
    fontSize: 10,
    color: '#999',
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  chartCaption: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  indicatorsSection: {
    marginBottom: SPACING.lg,
  },
  indicatorsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.md,
  },
  indicatorGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  indicator: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  indicatorIcon: {
    fontSize: 24,
    marginBottom: SPACING.sm,
  },
  indicatorLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  indicatorValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.xs,
  },
  indicatorDelta: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9C6FDE',
  },
  indicatorSecondary: {
    fontSize: 10,
    color: '#999',
    marginTop: SPACING.xs,
  },
  momentsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  momentsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.md,
  },
  momentItem: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(156, 111, 222, 0.1)',
  },
  momentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#9C6FDE',
    marginTop: SPACING.xs,
  },
  momentDate: {
    fontSize: 11,
    color: '#999',
    marginBottom: SPACING.xs,
  },
  momentTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.xs,
  },
  momentDescription: {
    fontSize: 12,
    color: '#666',
  },
  closingCard: {
    backgroundColor: 'rgba(168, 230, 161, 0.1)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  closingText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
  },
});
