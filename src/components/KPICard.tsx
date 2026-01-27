import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS, SPACING, RADIUS } from '../theme';

interface KPICardProps {
  icon: string;
  value: string;
  label: string;
}

const KPICard: React.FC<KPICardProps> = ({ icon, value, label }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  icon: {
    fontSize: 32,
    marginBottom: SPACING.md,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: 12,
    color: COLORS.lightGray,
  },
});

export default KPICard;
