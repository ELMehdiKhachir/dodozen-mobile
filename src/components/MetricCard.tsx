import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS, SPACING, RADIUS } from '../theme';

interface MetricCardProps {
  babyName: string;
  color: string;
  metrics: {
    label: string;
    value: string;
  }[];
}

const MetricCard: React.FC<MetricCardProps> = ({ babyName, color, metrics }) => {
  return (
    <View style={styles.card}>
      <View style={[styles.header, { backgroundColor: color + '20' }]}>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>👶</Text>
        </View>
        <Text style={styles.babyName}>{babyName}</Text>
      </View>

      <View style={styles.body}>
        {metrics.map((metric, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.label}>{metric.label}</Text>
            <Text style={styles.value}>{metric.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 18,
  },
  babyName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
  },
  body: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  label: {
    fontSize: 13,
    color: COLORS.lightGray,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.dark,
  },
});

export default MetricCard;
