import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SleepStatsAdvanced } from '../api/sleep-stats.api';

type Props = {
  advancedStats: SleepStatsAdvanced | null;
};

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h${mins.toString().padStart(2, '0')}`;
  }
  return `${mins}min`;
};

const StatItem = ({ label, value }: { label: string; value: string | number }) => (
  <View style={styles.statItem}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const PeriodStatsCard = ({
  title,
  stats
}: {
  title: string;
  stats: SleepStatsAdvanced['today'] | SleepStatsAdvanced['last24h'] | SleepStatsAdvanced['period'];
}) => (
  <View style={styles.periodCard}>
    <Text style={styles.periodTitle}>{title}</Text>
    <View style={styles.statsGrid}>
      <StatItem label="Total sommeil" value={formatDuration(stats.totalMinutes)} />
      <StatItem label="Nombre de sessions" value={stats.sessionsCount} />
      <StatItem label="Moyenne/session" value={formatDuration(stats.averageSessionMinutes)} />
      <StatItem label="Session la plus longue" value={formatDuration(stats.longestSessionMinutes)} />
      <StatItem label="Session la plus courte" value={formatDuration(stats.shortestSessionMinutes)} />
      <StatItem label="Médiane" value={formatDuration(stats.medianSessionMinutes)} />
    </View>
  </View>
);

const SleepAdvancedStatsCard: React.FC<Props> = ({ advancedStats }) => {
  if (!advancedStats) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Chargement des statistiques...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Statistiques de sommeil avancées</Text>

      <PeriodStatsCard title="Aujourd'hui" stats={advancedStats.today} />
      <PeriodStatsCard title="Dernières 24h" stats={advancedStats.last24h} />

      {advancedStats.range && (
        <PeriodStatsCard title={`Période ${advancedStats.range.from || ''} - ${advancedStats.range.to || ''}`} stats={advancedStats.period} />
      )}

      {/* Répartition par jour pour la période */}
      {advancedStats.period.sleepByDay.length > 0 && (
        <View style={styles.dailyBreakdown}>
          <Text style={styles.sectionTitle}>Répartition par jour</Text>
          {advancedStats.period.sleepByDay.map((day) => (
            <View key={day.date} style={styles.dayRow}>
              <Text style={styles.dayDate}>{day.date}</Text>
              <View style={styles.dayStats}>
                <Text>{formatDuration(day.totalMinutes)}</Text>
                <Text>{day.sessionsCount} sessions</Text>
                <Text>moy. {formatDuration(day.averageSessionMinutes)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  periodCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#2c3e50',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dailyBreakdown: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#2c3e50',
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  dayDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#495057',
  },
  dayStats: {
    flexDirection: 'row',
    gap: 12,
  },
});

export default SleepAdvancedStatsCard;