import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getSleepComparison, SleepCompareResponse } from '../api/sleep-compare.api';
import { getBabies } from '../api/babies.api';
import BabySelectorMulti from '../components/BabySelectorMulti';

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
        {comparisonData.range?.from && comparisonData.range?.to && (
          <View style={styles.dateRangeCard}>
            <Text style={styles.dateRangeText}>
              📅 {new Date(comparisonData.range.from).toLocaleDateString('fr-FR')} → {' '}
              {new Date(comparisonData.range.to).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        )}

        {/* Metrics Grid */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>📊 Résumé comparatif</Text>
          <View style={styles.metricsGrid}>
            {comparisonData.babies.map((baby, index) => (
              <View key={baby.babyId} style={styles.metricCard}>
                <View style={[styles.metricBorder, { borderLeftColor: getColorForIndex(index) }]}>
                  <Text style={styles.metricBabyName}>{baby.name}</Text>
                  
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Sommeil total</Text>
                    <Text style={styles.metricValue}>
                      {Math.floor(baby.totalMinutes / 60)}h {baby.totalMinutes % 60}m
                    </Text>
                  </View>
                  
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Nombre de sessions</Text>
                    <Text style={styles.metricValue}>{baby.sessionsCount}</Text>
                  </View>
                  
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Moyenne par session</Text>
                    <Text style={styles.metricValue}>{baby.averageSessionMinutes}m</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Daily Breakdown */}
        <View style={styles.dailyBreakdownSection}>
          <Text style={styles.sectionTitle}>📈 Détails quotidiens</Text>
          {comparisonData.babies.map((baby, index) => (
            <View key={baby.babyId} style={styles.babyDailyCard}>
              <View style={[styles.babyDailyHeader, { borderLeftColor: getColorForIndex(index) }]}>
                <Text style={styles.babyDailyTitle}>{baby.name}</Text>
                <Text style={styles.dayCount}>{baby.sleepByDay.length} jours</Text>
              </View>
              
              <FlatList
                scrollEnabled={false}
                data={baby.sleepByDay}
                keyExtractor={item => item.date}
                renderItem={({ item }) => (
                  <View style={styles.dailyItem}>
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
                )}
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔄 Comparer les bébés</Text>
        <Text style={styles.headerSubtitle}>Analyser et comparer les données de sommeil</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodCard}>
        <Text style={styles.cardLabel}>⏱️ Période d'analyse</Text>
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
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.loadingText}>Chargement des données...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ Erreur lors du chargement des données</Text>
        </View>
      ) : (
        renderBabyComparison()
      )}
    </ScrollView>
  );
}

const getColorForIndex = (index: number) => {
  const colors = ['#FF6B6B', '#4CAF50', '#2196F3', '#FF9800'];
  return colors[index % colors.length];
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
  periodCard: {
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
  cardLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999999',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  periodButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectorCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  selectedCount: {
    fontSize: 12,
    color: '#FF6B6B',
    marginBottom: 12,
    fontWeight: '500',
  },
  emptyState: {
    marginHorizontal: 20,
    marginVertical: 40,
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 13,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    marginHorizontal: 20,
    marginVertical: 40,
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  loadingText: {
    fontSize: 13,
    color: '#666666',
    marginTop: 12,
  },
  errorContainer: {
    marginHorizontal: 20,
    marginVertical: 20,
    padding: 16,
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
    fontWeight: '500',
  },
  comparisonContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  dateRangeCard: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#F0F7FF',
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#2196F3',
  },
  dateRangeText: {
    fontSize: 12,
    color: '#1565C0',
    fontWeight: '500',
  },
  metricsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  metricsGrid: {
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  metricBorder: {
    padding: 14,
    borderLeftWidth: 4,
  },
  metricBabyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#999999',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  dailyBreakdownSection: {
    marginBottom: 24,
  },
  babyDailyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  babyDailyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderLeftWidth: 4,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  babyDailyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  dayCount: {
    fontSize: 12,
    color: '#999999',
  },
  dailyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dateText: {
    fontSize: 12,
    color: '#999999',
    width: 50,
    fontWeight: '500',
  },
  sleepBar: {
    flex: 1,
    height: 20,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  sleepBarFill: {
    height: '100%',
  },
  sleepDuration: {
    fontSize: 12,
    color: '#666666',
    width: 70,
    textAlign: 'right',
    fontWeight: '500',
  },
});
