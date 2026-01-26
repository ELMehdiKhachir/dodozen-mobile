import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SleepStats } from '../api/sleep-stats.api';

type Props = {
  stats: SleepStats;
};

const StatBlock = ({
  title,
  minutes,
  sessions,
  avg,
}: {
  title: string;
  minutes: number;
  sessions: number;
  avg: number;
}) => (
  <View style={styles.block}>
    <Text style={styles.title}>{title}</Text>
    <Text>🕒 {minutes} min</Text>
    <Text>📦 {sessions} sessions</Text>
    <Text>📊 moy. {avg} min</Text>
  </View>
);

const SleepStatsCard: React.FC<Props> = ({ stats }) => {
  if (!stats) {
    return (
      <View style={styles.card}>
        <Text style={{ textAlign: 'center', color: '#666' }}>
          Chargement des statistiques...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <StatBlock
        title="Aujourd’hui"
        minutes={stats.today.totalMinutes}
        sessions={stats.today.sessionsCount}
        avg={stats.today.averageSessionMinutes}
      />
      <StatBlock
        title="Dernières 24h"
        minutes={stats.last24h.totalMinutes}
        sessions={stats.last24h.sessionsCount}
        avg={stats.last24h.averageSessionMinutes}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  block: {
    marginBottom: 12,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
});

export default SleepStatsCard;
