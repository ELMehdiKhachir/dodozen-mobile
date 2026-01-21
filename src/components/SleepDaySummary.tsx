import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SleepDayStat, formatMinutes } from '../utils/sleepStats';

type Props = {
  day: SleepDayStat;
};

const SleepDaySummary: React.FC<Props> = ({ day }) => {
  const isToday =
    day.date === new Date().toISOString().split('T')[0];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.date}>
          {new Date(day.date).toLocaleDateString()}
        </Text>

        {isToday && (
          <Text style={styles.badge}>Aujourd’hui</Text>
        )}
      </View>

      <Text style={styles.total}>
        😴 {formatMinutes(day.totalMinutes)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f3f3f3',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  date: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  badge: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  total: {
    fontSize: 14,
    marginTop: 4,
  },
});

export default SleepDaySummary;
