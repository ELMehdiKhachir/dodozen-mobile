import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getSleepComparison, SleepCompareResponse } from '../api/sleep-compare.api';
import { getBabies } from '../api/babies.api';
import BabySelectorMulti from '../components/BabySelectorMulti';
import BackgroundBubbles from '../components/BackgroundBubbles';
import MetricCard from '../components/MetricCard';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

type PeriodType = '7days' | '14days' | '30days' | 'custom';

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
      case 'custom':
        return;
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
        return [...prev, babyId];
      }
    });
  };

  const renderBabyComparison = () => {
    if (!comparisonData) return null;

    return (
      <View style={styles.comparisonContainer}>
        {/* Date Range */}
        {comparisonData.range?.from && comparisonData.range?.to && (
          <View style={styles.dateRangeCard}>
            <Text style={styles.dateRangeText}>
              📅 {new Date(comparisonData.range.from).toLocaleDateString('fr-FR')} →{' '}
              {new Date(comparisonData.range.to).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        )}

        {/* Metrics Cards */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>📊 Résumé comparatif</Text>
          {comparisonData.babies.map((baby, index) => (
            <MetricCard
              key={baby.babyId}
              babyName={baby.name}
              color={getColorForIndex(index)}
              metrics={[
                { label: 'Sommeil total', value: `${Math.floor(baby.totalMinutes / 60)}h ${baby.totalMinutes % 60}m` },
                { label: 'Sessions', value: `${baby.sessionsCount}` },
                { label: 'Moyenne/session', value: `${baby.averageSessionMinutes}m` },
              ]}
            />
          ))}
        </View>

        {/* Daily Breakdown */}
        <View style={styles.dailyBreakdownSection}>
          <Text style={styles.sectionTitle}>📈 Détails quotidiens</Text>
          {comparisonData.babies.map((baby, index) => (
            <View key={baby.babyId} style={styles.babyDailyCard}>
              <View style={styles.babyDailyHeader}>
                <View style={[styles.babyBadgeSmall, { backgroundColor: getColorForIndex(index) }]}>
                  <Text style={styles.babyBadgeTextSmall}>👶</Text>
                </View>
                <Text style={styles.babyDailyTitle}>{baby.name}</Text>
                <Text style={styles.dayCount}>{baby.sleepByDay.length} jours</Text>
              </View>
              
              <View style={styles.dailyList}>
                {baby.sleepByDay.map((item) => (
                  <View key={item.date} style={styles.dailyItem}>
                    <Text style={styles.dateText}>
                      {new Date(item.date).toLocaleDateString('fr-FR', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <View style={styles.sleepBar}>
                      <View
                        style={[
                          styles.sleepBarFill,
                          {
                            width: `${Math.min((item.totalMinutes / 840) * 100, 100)}%`,
                            backgroundColor: getColorForIndex(index),
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.sleepDuration}>
                      {Math.floor(item.totalMinutes / 60)}h {item.totalMinutes % 60}m
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Bubbles */}
      <BackgroundBubbles />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>🔄 Comparer</Text>
          <Text style={styles.heroSubtitle}>Analysez les données de sommeil</Text>
        </View>

        {/* Period Selector */}
        <View style={styles.periodCard}>
          <Text style={styles.cardLabel}>📅 Période d'analyse</Text>
          <View style={styles.periodButtons}>
            {(['7days', '14days', '30days', 'custom'] as PeriodType[]).map(p => (
              <TouchableOpacity
                key={p}
                style={[styles.periodButton, period === p && styles.periodButtonActive]}
                onPress={() => setPeriod(p)}
              >
                <Text
                  style={[
                    styles.periodButtonText,
                    period === p && styles.periodButtonTextActive,
                  ]}
                >
                  {p === '7days'
                    ? '7j'
                    : p === '14days'
                    ? '14j'
                    : p === '30days'
                    ? '30j'
                    : 'Custom'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Baby Selector */}
        <View style={styles.selectorCard}>
          <Text style={styles.cardLabel}>👶 Sélectionner les bébés</Text>
          <Text style={styles.selectedCount}>
            {selectedBabyIds.length === 0 ? 'Aucun bébé sélectionné' : `${selectedBabyIds.length} bébé${selectedBabyIds.length > 1 ? 's' : ''} sélectionné${selectedBabyIds.length > 1 ? 's' : ''}`}
          </Text>
          <BabySelectorMulti
            babies={babies}
            selectedIds={selectedBabyIds}
            onToggle={handleBabyToggle}
          />
        </View>

        {/* Results */}
        {selectedBabyIds.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍼</Text>
            <Text style={styles.emptyStateTitle}>Sélectionnez des bébés</Text>
            <Text style={styles.emptyStateText}>
              Choisissez au moins un bébé pour commencer la comparaison
            </Text>
          </View>
        ) : isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#7CB7FF" />
            <Text style={styles.loadingText}>Chargement des données...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ Erreur lors du chargement des données</Text>
          </View>
        ) : (
          renderBabyComparison()
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const getColorForIndex = (index: number) => {
  const colors = ['#FF6B6B', '#4CAF50', '#2196F3', '#FF9800'];
  return colors[index % colors.length];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBg,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
  },
  hero: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  heroTitle: TYPOGRAPHY.heroTitle,
  heroSubtitle: TYPOGRAPHY.heroSubtitle,
  periodCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.md,
    ...SHADOWS.large,
  },
  cardLabel: TYPOGRAPHY.cardLabel,
  periodButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: '#F0F4F8',
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodButtonText: {
    fontSize: 13,
    color: COLORS.gray,
    textAlign: 'center',
    fontWeight: '600',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  selectorCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.xl,
    ...SHADOWS.large,
  },
  selectedCount: {
    fontSize: 12,
    color: COLORS.primary,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.xl,
    paddingVertical: 50,
    paddingHorizontal: 30,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: SPACING.lg,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.xl,
    paddingVertical: 40,
    paddingHorizontal: 30,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: SPACING.md,
  },
  errorContainer: {
    backgroundColor: 'rgba(255,107,107,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  comparisonContainer: {
    marginBottom: SPACING.xl,
  },
  dateRangeCard: {
    backgroundColor: 'rgba(124,183,255,0.1)',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xl,
  },
  dateRangeText: {
    fontSize: 13,
    color: COLORS.gray,
    fontWeight: '600',
    textAlign: 'center',
  },
  metricsSection: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: TYPOGRAPHY.sectionTitle,
  dailyBreakdownSection: {
    marginBottom: SPACING.xxl,
  },
  babyDailyCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  babyDailyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: 'rgba(243,246,255,0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    gap: SPACING.md,
  },
  babyBadgeSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  babyBadgeTextSmall: {
    fontSize: 16,
  },
  babyDailyTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.dark,
  },
  dayCount: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '600',
  },
  dailyList: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  dailyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.gray,
    width: 50,
    fontWeight: '600',
  },
  sleepBar: {
    flex: 1,
    height: 24,
    backgroundColor: '#F0F4F8',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  sleepBarFill: {
    height: '100%',
    borderRadius: RADIUS.md,
  },
  sleepDuration: {
    fontSize: 12,
    color: COLORS.dark,
    width: 70,
    textAlign: 'right',
    fontWeight: '700',
  },
});
