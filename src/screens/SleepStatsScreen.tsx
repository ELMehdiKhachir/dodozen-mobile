import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useSleepData } from '../hooks/useSleepData';
import BabySelector from '../components/BabySelector';
import SleepAdvancedStatsCard from '../components/SleepAdvancedStatsCard';
import BackgroundBubbles from '../components/BackgroundBubbles';
import KPICard from '../components/KPICard';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

type Period = '7j' | '14j' | '30j' | 'all';

const PERIODS = [
  { id: '7j' as Period, label: '7 jours' },
  { id: '14j' as Period, label: '14 jours' },
  { id: '30j' as Period, label: '30 jours' },
  { id: 'all' as Period, label: 'Tout' },
];

const SleepStatsScreen: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('7j');
  
  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    advancedStats,
  } = useSleepData();

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>📊 Statistiques</Text>
          <Text style={styles.heroSubtitle}>Suivez les tendances de sommeil</Text>
        </View>

        {/* Baby & Period Selector */}
        <View style={styles.selectorCard}>
          <View style={styles.selectorSection}>
            <Text style={styles.selectorLabel}>👶 Bébé</Text>
            <BabySelector
              babies={babies}
              selectedBabyId={selectedBabyId}
              onSelect={setSelectedBabyId}
            />
          </View>

          <View style={styles.selectorSection}>
            <Text style={styles.selectorLabel}>📅 Période</Text>
            <View style={styles.periodSelector}>
              {PERIODS.map((period) => (
                <TouchableOpacity
                  key={period.id}
                  style={[
                    styles.periodButton,
                    selectedPeriod === period.id && styles.periodButtonActive,
                  ]}
                  onPress={() => setSelectedPeriod(period.id)}
                >
                  <Text
                    style={[
                      styles.periodButtonText,
                      selectedPeriod === period.id && styles.periodButtonTextActive,
                    ]}
                  >
                    {period.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* KPIs */}
        <View style={styles.kpisContainer}>
          <KPICard
            icon="😴"
            value={
              advancedStats?.period?.totalMinutes 
                ? `${Math.floor(advancedStats.period.totalMinutes / 60)}h${(advancedStats.period.totalMinutes % 60).toString().padStart(2, '0')}`
                : '—'
            }
            label="Total sommeil"
          />
          <KPICard
            icon="📊"
            value={advancedStats?.period?.sessionsCount ?? '—'}
            label="Nombre de sessions"
          />
          <KPICard
            icon="⏱️"
            value={
              advancedStats?.period?.averageSessionMinutes 
                ? `${Math.floor(advancedStats.period.averageSessionMinutes / 60)}h${(advancedStats.period.averageSessionMinutes % 60).toString().padStart(2, '0')}`
                : '—'
            }
            label="Moyenne/session"
          />
          <KPICard
            icon="🌙"
            value={
              advancedStats?.period?.longestSessionMinutes 
                ? `${Math.floor(advancedStats.period.longestSessionMinutes / 60)}h${(advancedStats.period.longestSessionMinutes % 60).toString().padStart(2, '0')}`
                : '—'
            }
            label="Session la plus longue"
          />
        </View>

        {/* Graph Section */}
        <View style={styles.graphCard}>
          <Text style={styles.graphTitle}>📈 Tendances</Text>
          <SleepAdvancedStatsCard advancedStats={advancedStats} />
        </View>

        {/* Insights */}
        <View style={styles.insightsCard}>
          <Text style={styles.insightsTitle}>💡 Observations</Text>
          
          <View style={styles.insightRow}>
            <Text style={styles.insightIcon}>🌙</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Sommeil nocturne</Text>
              <Text style={styles.insightText}>Durée moyenne entre 20h et 8h</Text>
            </View>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightIcon}>☀️</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Siestes diurnes</Text>
              <Text style={styles.insightText}>Sessions durant la journée</Text>
            </View>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightIcon}>⏱️</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>Régularité</Text>
              <Text style={styles.insightText}>Horaire stable facilite l'endormissement</Text>
            </View>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Conseils</Text>
          
          <View style={styles.tipRow}>
            <View style={styles.tipBadge}>
              <Text style={styles.tipBadgeText}>1</Text>
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipLabel}>Routine régulière</Text>
              <Text style={styles.tipText}>Maintenez les mêmes heures de sommeil</Text>
            </View>
          </View>

          <View style={styles.tipRow}>
            <View style={styles.tipBadge}>
              <Text style={styles.tipBadgeText}>2</Text>
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipLabel}>Environnement calme</Text>
              <Text style={styles.tipText}>Chambre sombre et tranquille</Text>
            </View>
          </View>

          <View style={styles.tipRow}>
            <View style={styles.tipBadge}>
              <Text style={styles.tipBadgeText}>3</Text>
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipLabel}>Suivi continu</Text>
              <Text style={styles.tipText}>Les données aident à identifier les patterns</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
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
  selectorCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.xl,
    ...SHADOWS.large,
  },
  selectorSection: {
    marginBottom: SPACING.lg,
  },
  selectorLabel: TYPOGRAPHY.cardLabel,
  periodSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    backgroundColor: '#F0F4F8',
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodButtonText: {
    ...TYPOGRAPHY.buttonText,
    color: COLORS.gray,
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  kpisContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  graphCard: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.xl,
    ...SHADOWS.large,
  },
  graphTitle: TYPOGRAPHY.sectionTitle,
  insightsCard: {
    backgroundColor: COLORS.glassLight,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.xl,
    ...SHADOWS.medium,
  },
  insightsTitle: TYPOGRAPHY.sectionTitle,
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  insightIcon: {
    fontSize: 20,
    marginRight: SPACING.md,
    marginTop: SPACING.sm,
  },
  insightContent: {
    flex: 1,
  },
  insightLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  insightText: {
    fontSize: 12,
    color: COLORS.lightGray,
    lineHeight: 18,
  },
  tipsCard: {
    backgroundColor: 'rgba(255,251,240,0.9)',
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: '#FFE4B3',
    ...SHADOWS.medium,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E65100',
    marginBottom: SPACING.lg,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  tipBadge: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.warning,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  tipBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tipContent: {
    flex: 1,
  },
  tipLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: SPACING.sm,
  },
  tipText: {
    fontSize: 12,
    color: '#F57C00',
    lineHeight: 18,
  },
});

export default SleepStatsScreen;