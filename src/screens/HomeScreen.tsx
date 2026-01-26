import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';

type Props = {
  navigation: any;
};

interface Baby {
  id: number;
  name: string;
  birthDate: string;
}

const screenWidth = Dimensions.get('window').width;
const cardWidth = (screenWidth - 48) / 2;

export default function HomeScreen({ navigation }: Props) {
  const [babies, setBabies] = useState<Baby[]>([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      fetchBabies();
    }, [])
  );

  const fetchBabies = async () => {
    try {
      setLoading(true);
      const res = await client.get('/babies');
      setBabies(res.data || []);
    } catch (error) {
      console.error('Error fetching babies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBabyPress = (babyId: number) => {
    navigation.navigate('SleepEvents', { babyId });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🍼 DodoZen</Text>
        <Text style={styles.subtitle}>Suivi du sommeil de bébé</Text>
      </View>

      {/* Babies Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>👶 Mes bébés</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateBaby')}
          >
            <Text style={styles.addButtonText}>+ Ajouter</Text>
          </TouchableOpacity>
        </View>

        {babies.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Aucun bébé ajouté</Text>
            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={() => navigation.navigate('CreateBaby')}
            >
              <Text style={styles.primaryButtonText}>Créer mon premier bébé</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.babyGrid}>
            {babies.map((baby) => (
              <TouchableOpacity
                key={baby.id}
                style={styles.babyCard}
                onPress={() => handleBabyPress(baby.id)}
              >
                <Text style={styles.babyCardIcon}>👼</Text>
                <Text style={styles.babyCardName}>{baby.name}</Text>
                <Text style={styles.babyCardAge}>
                  {new Date().getFullYear() - new Date(baby.birthDate).getFullYear()} ans
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Quick Actions */}
      {babies.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Actions rapides</Text>
          
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('SleepStats')}
          >
            <View style={styles.actionCardContent}>
              <Text style={styles.actionCardIcon}>📊</Text>
              <View style={styles.actionCardText}>
                <Text style={styles.actionCardTitle}>Statistiques</Text>
                <Text style={styles.actionCardDesc}>Voir le résumé du sommeil</Text>
              </View>
            </View>
            <Text style={styles.actionCardArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('CompareSleep')}
          >
            <View style={styles.actionCardContent}>
              <Text style={styles.actionCardIcon}>🔄</Text>
              <View style={styles.actionCardText}>
                <Text style={styles.actionCardTitle}>Comparer</Text>
                <Text style={styles.actionCardDesc}>Comparer le sommeil des bébés</Text>
              </View>
            </View>
            <Text style={styles.actionCardArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('SleepEvents')}
          >
            <View style={styles.actionCardContent}>
              <Text style={styles.actionCardIcon}>😴</Text>
              <View style={styles.actionCardText}>
                <Text style={styles.actionCardTitle}>Événements</Text>
                <Text style={styles.actionCardDesc}>Tous les événements de sommeil</Text>
              </View>
            </View>
            <Text style={styles.actionCardArrow}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tips Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Conseil du jour</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            Un nouveau-né a besoin de 16-17 heures de sommeil par jour. Suivez les habitudes de votre bébé pour mieux comprendre ses besoins.
          </Text>
        </View>
      </View>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  addButton: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '600',
  },
  babyGrid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  babyCard: {
    width: cardWidth,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  babyCardIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  babyCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  babyCardAge: {
    fontSize: 12,
    color: '#999999',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionCardIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  actionCardText: {
    flex: 1,
  },
  actionCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  actionCardDesc: {
    fontSize: 12,
    color: '#999999',
  },
  actionCardArrow: {
    fontSize: 20,
    color: '#CCCCCC',
  },
  tipCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipText: {
    fontSize: 13,
    color: '#E65100',
    lineHeight: 20,
  },
  spacer: {
    height: 20,
  },
});
