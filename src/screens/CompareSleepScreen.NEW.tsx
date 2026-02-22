import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getSleepComparison, SleepCompareResponse } from '../api/sleep-compare.api';
import { getBabies } from '../api/babies.api';
import BabySelectorMulti from '../components/BabySelectorMulti';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

type PeriodType = '7days' | '14days' | '30days';

const BAR_COLORS = ['#C5A8FF', '#A8E6A1', '#A8CFFF'];

const screenWidth = Dimensions.get('window').width;

export default function CompareSleepScreen() {
  const [selectedBabyIds, setSelectedBabyIds] = useState<number[]>([]);
  const [period, setPeriod] = useState<PeriodType>('7days');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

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
        if (prev.length >= 2) return prev;
        return [...prev, babyId];
      }
    });
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h${mins.toString().padStart(2, '0')}`;
  };

  const getMainComparison = () => {
    if (!comparisonData || comparisonData.babies.length !== 2) return null;

    const [baby1, baby2] = comparisonData.babies;
    const diff = baby1.totalMinutes - baby2.totalMinutes;
    const avgDiff = Math.round(diff / 7);

    if (Math.abs(avgDiff) < 10) {
      return {
        title: 'Dormeurs similaires',
        text: `${baby1.name} et ${baby2.name} ont des rythmes très proches.`,
        icon: '😴',
      };
    }

    const longerSleeper = diff > 0 ? baby1.name : baby2.name;
    return {
      title: 'Différence observée',
      text: `${longerSleeper} dort environ ${Math.abs(avgDiff)} min de plus chaque nuit.`,
      icon: '📊',
    };
  };

  if (!babies.length) {
    return (
      <SafeAreaView style={styles.container}>
        <BackgroundBubbles />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👶</Text>
            <Text style={styles.emptyTitle}>Aucun bébé</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Comparer</Text>
          <Text style={styles.headerSubtitle}>le sommeil de vos enfants</Text>
        </View>

        {/* Period Pills */}
        <View style={styles.periodContainer}>
          {[
            { id: '7days' as const, label: '7 jours' },
            { id: '14days' as const, label: '14 jours' },
            { id: '30days' as const, label: '30 jours' },
          ].map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.pill, period === p.id && styles.pillActive]}
              onPress={() => setPeriod(p.id)}
            >
              <Text style={[styles.pillText, period === p.id && styles.pillTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Baby Selector Card */}
        <View style={styles.selectorCard}>
          <Text style={styles.selectorTitle}>Sélectionner 2 enfants</Text>
          <View style={styles.babyGrid}>
            {babies.map(baby => (
              <TouchableOpacity
                key={baby.id}
                style={[
                  styles.babyButton,
                  selectedBabyIds.includes(baby.id) && styles.babyButtonActive,
                ]}
                onPress={() => handleBabyToggle(baby.id)}
              >
                <Text style={styles.babyButtonEmoji}>👶</Text>
                <Text style={styles.babyButtonName}>{baby.name}</Text>
                {selectedBabyIds.includes(baby.id) && (
                  <Text style={styles.babyButtonCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Results */}
        {selectedBabyIds.length === 0 ? (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderIcon}>👥</Text>
            <Text style={styles.placeholderText}>Choisissez 2 enfants pour voir la comparaison</Text>
          </View>
        ) : isLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#9C6FDE" />
          </View>
        ) : error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>⚠️ Erreur: {error instanceof Error ? error.message : 'Impossible de charger'}</Text>
          </View>
        ) : selectedBabyIds.length === 2 && comparisonData ? (
          <>
            {/* Main Card */}
            {getMainComparison() && (
              <View style={styles.mainCard}>
                <Text style={styles.mainIcon}>{getMainComparison().icon}</Text>
                <Text style={styles.mainTitle}>{getMainComparison().title}</Text>
                <Text style={styles.mainText}>{getMainComparison().text}</Text>
              </View>
            )}

            {/* Daily Bars */}
            <View style={styles.graphCard}>
              <Text style={styles.graphTitle}>Jour par jour</Text>
              
              {comparisonData.babies[0].sleepByDay.map((day, dayIdx) => {
                const baby1Day = comparisonData.babies[0].sleepByDay[dayIdx];
                const baby2Day = comparisonData.babies[1].sleepByDay[dayIdx];
                
                const maxMins = Math.max(baby1Day?.totalMinutes || 0, baby2Day?.totalMinutes || 0, 180);
                
                return (
                  <View key={dayIdx} style={styles.dayRow}>
                    <Text style={styles.dayLabel}>
                      {new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </Text>
                    
                    <View style={styles.barsWrapper}>
                      {comparisonData.babies.map((baby, babyIdx) => {
                        const dayData = baby.sleepByDay[dayIdx];
                        const mins = dayData?.totalMinutes || 0;
                        const pct = (mins / maxMins) * 100;
                        
                        return (
                          <View key={babyIdx} style={styles.barSection}>
                            <View
                              style={[
                                styles.bar,
                                {
                                  width: `${pct}%`,
                                  backgroundColor: BAR_COLORS[babyIdx],
                                },
                              ]}
                            />
                            <Text style={styles.barValue}>{formatDuration(mins)}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Stats Card */}
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Récapitulatif</Text>
              {comparisonData.babies.map((baby, idx) => (
                <View key={baby.babyId} style={styles.statBlock}>
                  <View style={styles.statHeader}>
                    <Text style={styles.statEmoji}>👶</Text>
                    <Text style={styles.statName}>{baby.name}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Total: </Text>
                    <Text style={styles.statValue}>{formatDuration(baby.totalMinutes)}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Moyenne/nuit: </Text>
                    <Text style={styles.statValue}>{formatDuration(Math.round(baby.totalMinutes / 7))}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Nuits: </Text>
                    <Text style={styles.statValue}>{baby.sessionsCount}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Closing */}
            <View style={styles.closingCard}>
              <Text style={styles.closingText}>
                💙 Chaque enfant a son propre rythme de sommeil.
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
    paddingVertical: SPACING.md,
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
  periodContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  pill: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD',
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: '#9C6FDE',
    borderColor: '#9C6FDE',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  selectorCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  selectorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.md,
  },
  babyGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  babyButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: '#F5EBFF',
    borderWidth: 2,
    borderColor: '#EDD7FF',
    alignItems: 'center',
  },
  babyButtonActive: {
    backgroundColor: '#E5D2FF',
    borderColor: '#9C6FDE',
  },
  babyButtonEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  babyButtonName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  babyButtonCheck: {
    position: 'absolute',
    top: 6,
    right: 8,
    fontSize: 16,
    fontWeight: '700',
    color: '#9C6FDE',
  },
  placeholderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    paddingVertical: 60,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  loadingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    paddingVertical: 40,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  errorCard: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  errorText: {
    fontSize: 13,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  mainCard: {
    backgroundColor: 'rgba(168, 197, 255, 0.15)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  mainIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  mainTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.xs,
  },
  mainText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
  graphCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  graphTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.md,
  },
  dayRow: {
    marginBottom: SPACING.lg,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: SPACING.sm,
    textTransform: 'capitalize',
  },
  barsWrapper: {
    flexDirection: 'column',
    gap: SPACING.xs,
  },
  barSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  bar: {
    height: 28,
    borderRadius: RADIUS.sm,
    minWidth: 20,
  },
  barValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    width: 40,
  },
  statsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: SPACING.md,
  },
  statBlock: {
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  statEmoji: {
    fontSize: 18,
  },
  statName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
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
  },
});
