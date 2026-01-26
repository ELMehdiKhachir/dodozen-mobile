import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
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

  // Calculate dates based on period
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
        return; // Don't update dates for custom period
    }

    setFromDate(from);
    setToDate(to);
  }, [period]);

  // Fetch babies for selection
  const { data: babies = [] } = useQuery({
    queryKey: ['babies'],
    queryFn: getBabies,
  });

  // Fetch comparison data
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
        <Text style={styles.sectionTitle}>Sleep Comparison</Text>

        {comparisonData.range?.from && comparisonData.range?.to && (
          <Text style={styles.dateRange}>
            {new Date(comparisonData.range.from).toLocaleDateString()} -{' '}
            {new Date(comparisonData.range.to).toLocaleDateString()}
          </Text>
        )}

        {/* Summary metrics */}
        <View style={styles.metricsGrid}>
          {comparisonData.babies.map(baby => (
            <View key={baby.babyId} style={styles.metricCard}>
              <Text style={styles.babyName}>{baby.name}</Text>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Total Sleep</Text>
                <Text style={styles.metricValue}>
                  {Math.floor(baby.totalMinutes / 60)}h {baby.totalMinutes % 60}m
                </Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Sessions</Text>
                <Text style={styles.metricValue}>{baby.sessionsCount}</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Avg/Session</Text>
                <Text style={styles.metricValue}>
                  {baby.averageSessionMinutes}m
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Daily breakdown */}
        <View style={styles.dailyBreakdown}>
          <Text style={styles.sectionTitle}>Daily Sleep Duration</Text>
          {comparisonData.babies.map(baby => (
            <View key={baby.babyId} style={styles.babyDailySection}>
              <Text style={styles.babyDailyTitle}>{baby.name}</Text>
              <FlatList
                scrollEnabled={false}
                data={baby.sleepByDay}
                keyExtractor={item => item.date}
                renderItem={({ item }) => (
                  <View style={styles.dailyItem}>
                    <Text style={styles.dateText}>
                      {new Date(item.date).toLocaleDateString('en-US', {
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
    <ScrollView style={styles.container}>
      {/* Period selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Period</Text>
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
                  ? '7 Days'
                  : p === '14days'
                  ? '14 Days'
                  : p === '30days'
                  ? '30 Days'
                  : 'Custom'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Baby selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Babies</Text>
        <BabySelectorMulti
          babies={babies}
          selectedIds={selectedBabyIds}
          onToggle={handleBabyToggle}
        />
      </View>

      {/* Comparison results */}
      {selectedBabyIds.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Select at least one baby to compare</Text>
        </View>
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error loading comparison data</Text>
        </View>
      ) : (
        renderBabyComparison()
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  section: {
    marginBottom: 24,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  periodButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 1,
    minWidth: '45%',
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  periodButtonTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: 'white',
    padding: 32,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  loadingContainer: {
    backgroundColor: 'white',
    padding: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
  comparisonContainer: {
    marginBottom: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  babyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  metric: {
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  dailyBreakdown: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
  },
  babyDailySection: {
    marginBottom: 20,
  },
  babyDailyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  dailyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
    width: 50,
  },
  sleepBar: {
    flex: 1,
    height: 24,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  sleepBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  sleepDuration: {
    fontSize: 12,
    color: '#666',
    width: 60,
    textAlign: 'right',
  },
  dateRange: {
    fontSize: 12,
    color: '#999',
    marginBottom: 16,
  },
});
