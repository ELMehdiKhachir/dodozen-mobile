import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSleepData } from '../hooks/useSleepData';
import BabySelector from '../components/BabySelector';
import SleepAdvancedStatsCard from '../components/SleepAdvancedStatsCard';

const SleepStatsScreen: React.FC = () => {
  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    advancedStats,
  } = useSleepData();

  const selectedBaby = babies.find(b => b.id === selectedBabyId);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Statistiques du sommeil</Text>
        <Text style={styles.headerSubtitle}>Suivi détaillé et tendances</Text>
      </View>

      {/* Baby Selector */}
      <View style={styles.selectorCard}>
        <BabySelector
          babies={babies}
          selectedBabyId={selectedBabyId}
          onSelect={setSelectedBabyId}
        />
      </View>

      {/* Baby Info Card */}
      {selectedBaby && (
        <View style={styles.infoCard}>
          <Text style={styles.infoEmoji}>👶</Text>
          <Text style={styles.infoName}>{selectedBaby.name}</Text>
          <Text style={styles.infoText}>
            Analyse des données de sommeil en détail
          </Text>
        </View>
      )}

      {/* Stats Card */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>📈 Vue d'ensemble</Text>
        <SleepAdvancedStatsCard advancedStats={advancedStats} />
      </View>

      {/* Insights Section */}
      <View style={styles.insightsSection}>
        <Text style={styles.sectionTitle}>💡 Observations</Text>
        
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>🌙</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Sommeil nocturne</Text>
            <Text style={styles.insightText}>
              Durée moyenne de sommeil entre 20h et 8h du matin
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>☀️</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Siestes diurnes</Text>
            <Text style={styles.insightText}>
              Sessions de sommeil pendant la journée
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>⏱️</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Horaire régulier</Text>
            <Text style={styles.insightText}>
              Un horaire stable facilite l'endormissement
            </Text>
          </View>
        </View>
      </View>

      {/* Tips Section */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>💡 Conseils</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipNumber}>1</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Routine régulière</Text>
            <Text style={styles.tipText}>
              Essayez de maintenir les mêmes heures de sommeil chaque jour
            </Text>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipNumber}>2</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Environnement calme</Text>
            <Text style={styles.tipText}>
              Une chambre sombre et tranquille favorise le sommeil
            </Text>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipNumber}>3</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Suivi continu</Text>
            <Text style={styles.tipText}>
              Les données de cette semaine aident à identifier les patterns
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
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
  selectorCard: {
    margin: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  infoCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  infoName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#666666',
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  insightsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  insightIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  insightText: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
  },
  tipsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
    marginRight: 12,
    minWidth: 24,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 12,
    color: '#E65100',
    lineHeight: 18,
  },
});

export default SleepStatsScreen;