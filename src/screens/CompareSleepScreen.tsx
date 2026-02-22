import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getSleepComparison, SleepCompareResponse } from '../api/sleep-compare.api';
import { getBabies } from '../api/babies.api';
import BabySelectorMulti from '../components/BabySelectorMulti';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

type PeriodType = '7days' | '14days' | '30days';

export default function CompareSleepScreen() {
  const [selectedBabyIds, setSelectedBabyIds] = useState<number[]>([]);
  const [period, setPeriod] = useState<PeriodType>('7days');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const today = new Date();
    const to = new Date(today);
    let from = new Date(today);

    switch (period) {
      case '7days':
        from.setDate(to.getDate() - 7);
        break;
      case '14days':
        from.setDate(to.getDate() - 14);
        break;
      case '30days':
        from.setDate(to.getDate() - 30);
        break;
    }

    setFromDate(from);
    setToDate(to);
  }, [period]);

  const { data: babies = [] } = useQuery({
    queryKey: ['babies'],
    queryFn: getBabies,
  });

  const { data: comparisonData, isLoading, error } = useQuery<SleepCompareResponse | null>({
    queryKey: ['sleepComparison', selectedBabyIds, fromDate, toDate],
    queryFn: () => {
      if (selectedBabyIds.length === 0 || !fromDate || !toDate) {
        return null;
      }
      return getSleepComparison(selectedBabyIds, fromDate, toDate);
    },
    enabled: selectedBabyIds.length > 0 && fromDate !== null && toDate !== null,
  });

  const handleBabyToggle = (babyId: number) => {
    setSelectedBabyIds(prev => {
      if (prev.includes(babyId)) {
        return prev.filter(id => id !== babyId);
      } else {
        // Limit to 2 babies max
        if (prev.length >= 2) return prev;
        return [...prev, babyId];
      }
    });
  };

  // Calculate main difference
  const getMainDifference = () => {
    if (!comparisonData || comparisonData.babies.length !== 2) return null;

    const [baby1, baby2] = comparisonData.babies;
    const diff = baby1.totalMinutes - baby2.totalMinutes;
    const diffPerDay = Math.round(diff / 7); // Average per day

    if (Math.abs(diffPerDay) < 5) {
      return {
        text: `Sur ${period === '7days' ? '7' : period === '14days' ? '14' : '30'} jours, ${baby1.name} et ${baby2.name} dorment sensiblement la même durée.`,
        subtext: 'Les rythmes sont très similaires.',
      };
    }

    const longerSleeper = diff > 0 ? baby1.name : baby2.name;
    const shorterSleeper = diff > 0 ? baby2.name : baby1.name;

    return {
      text: `Sur ${period === '7days' ? '7' : period === '14days' ? '14' : '30'} jours, ${longerSleeper} a dormi en moyenne +${Math.abs(diffPerDay)} min par jour par rapport à ${shorterSleeper}.`,
      subtext: 'Écart fréquent entre enfants d\'âges différents.',
    };
  };

  // Generate synthesis
  const getSynthesis = () => {
    if (!comparisonData || comparisonData.babies.length === 0) return [];

    const insights: string[] = [];

    if (comparisonData.babies.length === 2) {
      const [baby1, baby2] = comparisonData.babies;
      
      // Average comparison
      if (baby1.totalMinutes > baby2.totalMinutes) {
        insights.push(`En moyenne, ${baby1.name} dort plus longtemps que ${baby2.name}.`);
      } else if (baby2.totalMinutes > baby1.totalMinutes) {
        insights.push(`En moyenne, ${baby2.name} dort plus longtemps que ${baby1.name}.`);
      }

      // Regularity (variance in daily sleep)
      const variance1 = calculateVariance(baby1.sleepByDay.map(d => d.totalMinutes));
      const variance2 = calculateVariance(baby2.sleepByDay.map(d => d.totalMinutes));
      
      if (variance1 < variance2 * 0.8) {
        insights.push(`Les horaires sont plus réguliers chez ${baby1.name}.`);
      } else if (variance2 < variance1 * 0.8) {
        insights.push(`Les horaires sont plus réguliers chez ${baby2.name}.`);
      }
    }

    insights.push('Les variations observées restent normales.');

    return insights.slice(0, 3);
  };

  const calculateVariance = (values: number[]) => {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  };

  // Merge daily data for timeline
  const getDailyTimeline = () => {
    if (!comparisonData || comparisonData.babies.length === 0) return [];

    // Get all unique dates
    const allDates = new Set<string>();
    comparisonData.babies.forEach(baby => {
      baby.sleepByDay.forEach(day => allDates.add(day.date));
    });

    const sortedDates = Array.from(allDates).sort();

    return sortedDates.map(date => {
      const dayData: any = { date };
      
      comparisonData.babies.forEach((baby, index) => {
        const dayInfo = baby.sleepByDay.find(d => d.date === date);
        dayData[`baby${index}`] = {
          name: baby.name,
          minutes: dayInfo?.totalMinutes || 0,
        };
      });

      return dayData;
    });
  };

  const renderBabyComparison = () => {
    if (!comparisonData) return null;

    const mainDiff = getMainDifference();
    const synthesis = getSynthesis();
    const timeline = getDailyTimeline();
    const maxMinutes = Math.max(
      ...comparisonData.babies.flatMap(b => b.sleepByDay.map(d => d.totalMinutes)),
      1
    );

    return (
      <View style={styles.comparisonContainer}>
        {/* Main Difference Card */}
        {mainDiff && comparisonData.babies.length === 2 && (
          <View style={styles.mainDifferenceCard}>
            <Text style={styles.mainDifferenceIcon}>📊</Text>
            <View style={styles.mainDifferenceContent}>
              <Text style={styles.mainDifferenceTitle}>Différence principale</Text>
              <Text style={styles.mainDifferenceText}>{mainDiff.text}</Text>
              <Text style={styles.mainDifferenceSubtext}>{mainDiff.subtext}</Text>
            </View>
          </View>
        )}

        {/* Timeline Comparative */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>Comparaison journalière</Text>
          
          {timeline.map((day, idx) => {
            const date = new Date(day.date);
            const dayName = date.toLocaleDateString('fr-FR', { weekday: 'short' });
            const dayLabel = dayName.charAt(0).toUpperCase() + dayName.slice(1);

            return (
              <View key={day.date} style={styles.timelineDay}>
                <Text style={styles.dayLabel}>{dayLabel}</Text>
                
                <View style={styles.timelineBars}>
                  {comparisonData.babies.map((baby, babyIdx) => {
                    const babyData = day[`baby${babyIdx}`];
                    if (!babyData) return null;

                    const widthPercent = (babyData.minutes / maxMinutes) * 100;
                    const hours = Math.floor(babyData.minutes / 60);
                    const mins = babyData.minutes % 60;
                    const durationText = `${hours}h${mins > 0 ? mins.toString().padStart(2, '0') : ''}`;

                    return (
                      <View key={babyIdx} style={styles.babyBar}>
                        <View style={styles.babyBarLabel}>
                          <Text style={styles.babyBarEmoji}>{baby.avatar || '👶'}</Text>
                          <Text style={styles.babyBarName}>{babyData.name}</Text>
                        </View>
                        <View style={styles.barContainer}>
                          <View
                            style={[
                              styles.barFill,
                              {
                                width: `${widthPercent}%`,
                                backgroundColor: getBabyColor(babyIdx),
                              },
                            ]}
                          >
                            <Text style={styles.barText}>{durationText}</Text>
                          </View>
                        </View>
                        <Text style={styles.barDuration}>{durationText}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        {/* Synthesis */}
        <View style={styles.synthesisSection}>
          <Text style={styles.sectionTitle}>Synthèse</Text>
          {synthesis.map((insight, idx) => (
            <View key={idx} style={styles.insightRow}>
              <Text style={styles.insightIcon}>{getInsightIcon(idx)}</Text>
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>

        {/* Details (collapsible) */}
        <TouchableOpacity
          style={styles.detailsToggle}
          onPress={() => setShowDetails(!showDetails)}
          activeOpacity={0.7}
        >
          <Text style={styles.detailsToggleText}>
            Voir les chiffres détaillés {showDetails ? '▲' : '▼'}
          </Text>
        </TouchableOpacity>

        {showDetails && (
          <View style={styles.detailsSection}>
            {comparisonData.babies.map((baby, idx) => (
              <View key={baby.babyId} style={styles.detailCard}>
                <View style={styles.detailHeader}>
                  <View style={[styles.detailBadge, { backgroundColor: getBabyColor(idx) }]}>
                    <Text style={styles.detailBadgeText}>{baby.avatar || '👶'}</Text>
                  </View>
                  <Text style={styles.detailBabyName}>{baby.name}</Text>
                </View>
                <View style={styles.detailStats}>
                  <View style={styles.detailStat}>
                    <Text style={styles.detailStatLabel}>Sommeil total</Text>
                    <Text style={styles.detailStatValue}>
                      {Math.floor(baby.totalMinutes / 60)}h {baby.totalMinutes % 60}m
                    </Text>
                  </View>
                  <View style={styles.detailStat}>
                    <Text style={styles.detailStatLabel}>Sessions</Text>
                    <Text style={styles.detailStatValue}>{baby.sessionsCount}</Text>
                  </View>
                  <View style={styles.detailStat}>
                    <Text style={styles.detailStatLabel}>Moyenne/session</Text>
                    <Text style={styles.detailStatValue}>{baby.averageSessionMinutes}m</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Closing Message */}
        <View style={styles.closingMessage}>
          <Text style={styles.closingText}>
            Chaque enfant évolue à son rythme.{'\n'}
            Ces comparaisons servent à observer, pas à évaluer.
          </Text>
        </View>
      </View>
    );
  };

  const getBabyColor = (index: number) => {
    const colors = ['#A8C5FF', '#C5A8FF', '#FFC9A8', '#A8FFE6'];
    return colors[index % colors.length];
  };

  const getInsightIcon = (index: number) => {
    const icons = ['😴', '🌙', '💙'];
    return icons[index % icons.length];
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroIcon}>📊</Text>
          <Text style={styles.heroTitle}>Période d'analyse</Text>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['7days', '14days', '30days'] as PeriodType[]).map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, period === p && styles.periodButtonActive]}
              onPress={() => setPeriod(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.periodButtonText, period === p && styles.periodButtonTextActive]}>
                {p === '7days' ? '7j' : p === '14days' ? '14j' : '30j'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Baby Selector */}
        <View style={styles.babySelectorCard}>
          <BabySelectorMulti
            babies={babies}
            selectedIds={selectedBabyIds}
            onToggle={handleBabyToggle}
          />
          {selectedBabyIds.length > 0 && selectedBabyIds.length < 2 && (
            <Text style={styles.selectionHint}>Sélectionnez un deuxième bébé pour comparer</Text>
          )}
        </View>

        {/* Results */}
        {selectedBabyIds.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>👶</Text>
            <Text style={styles.emptyStateTitle}>Sélectionnez des bébés</Text>
            <Text style={styles.emptyStateText}>
              Choisissez au moins un bébé pour voir son rythme de sommeil
            </Text>
          </View>
        ) : isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ Erreur lors du chargement</Text>
          </View>
        ) : (
          renderBabyComparison()
        )}
        
        <View style={{ height: 60 }} />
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
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  heroIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#C5A8FF',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#FFF',
  },
  babySelectorCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  selectionHint: {
    fontSize: 12,
    color: '#9C6FDE',
    marginTop: SPACING.md,
    textAlign: 'center',
    fontWeight: '500',
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.xl,
    paddingVertical: 60,
    paddingHorizontal: 30,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.xl,
    paddingVertical: 50,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  loadingText: {
    fontSize: 13,
    color: '#666',
    marginTop: SPACING.md,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  comparisonContainer: {
    gap: SPACING.lg,
  },
  mainDifferenceCard: {
    backgroundColor: 'rgba(168, 197, 255, 0.15)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    gap: SPACING.sm,
    ...SHADOWS.medium,
  },
  mainDifferenceIcon: {
    fontSize: 24,
    marginTop: 2,
  },
  mainDifferenceContent: {
    flex: 1,
    flexShrink: 1,
  },
  mainDifferenceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9C6FDE',
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mainDifferenceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    lineHeight: 20,
    marginBottom: SPACING.sm,
    flexWrap: 'wrap',
  },
  mainDifferenceSubtext: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    flexWrap: 'wrap',
  },
  timelineSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingLeft: SPACING.xl,
    ...SHADOWS.medium,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.lg,
    paddingLeft: SPACING.sm,
  },
  timelineDay: {
    marginBottom: SPACING.lg,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
    marginBottom: SPACING.sm,
    textTransform: 'capitalize',
  },
  timelineBars: {
    gap: SPACING.xs,
  },
  babyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xs,
  },
  babyBarLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    gap: 6,
  },
  babyBarEmoji: {
    fontSize: 12,
    width: 24,
    textAlign: 'center',
  },
  babyBarName: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
    flex: 1,
    flexShrink: 1,
  },
  barContainer: {
    flex: 1,
    height: 26,
    backgroundColor: '#F0F0F0',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    minWidth: 40,
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    paddingHorizontal: 6,
    minWidth: 40,
  },
  barText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    flexShrink: 1,
  },
  barDuration: {
    fontSize: 10,
    fontWeight: '600',
    color: '#333',
    minWidth: 40,
    textAlign: 'center',
  },
  synthesisSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  insightIcon: {
    fontSize: 18,
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    flexShrink: 1,
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
    flexWrap: 'wrap',
  },
  detailsToggle: {
    backgroundColor: 'rgba(156, 111, 222, 0.1)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  detailsToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9C6FDE',
  },
  detailsSection: {
    gap: SPACING.sm,
  },
  detailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  detailBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBadgeText: {
    fontSize: 16,
  },
  detailBabyName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    flexShrink: 1,
  },
  detailStats: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  detailStat: {
    flex: 1,
    flexShrink: 1,
  },
  detailStatLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  detailStatValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
  },
  closingMessage: {
    backgroundColor: 'rgba(168, 255, 230, 0.15)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
  },
  closingText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
    flexWrap: 'wrap',
  },
});
