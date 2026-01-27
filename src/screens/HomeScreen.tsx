import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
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
const cardWidth = (screenWidth - 56) / 2;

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

  const renderBabies = () => {
    if (loading) {
      return (
        <View style={styles.loadingCard}>
          <ActivityIndicator color="#7CB7FF" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      );
    }

    if (babies.length === 0) {
      return (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🍼</Text>
          <Text style={styles.emptyTitle}>Aucun bébé encore</Text>
          <Text style={styles.emptySubtitle}>Ajoute un profil pour commencer le suivi.</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('CreateBaby')}
          >
            <Text style={styles.primaryButtonText}>Créer mon premier bébé</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.babyGrid}>
        {babies.map((baby) => (
          <TouchableOpacity
            key={baby.id}
            style={styles.babyCard}
            onPress={() => handleBabyPress(baby.id)}
          >
            <View style={styles.babyBadge}>
              <Text style={styles.babyBadgeText}>👶</Text>
            </View>
            <Text style={styles.babyCardName}>{baby.name}</Text>
            <Text style={styles.babyCardAge}>
              {new Date().getFullYear() - new Date(baby.birthDate).getFullYear()} ans
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.backgroundTop} />
        <View style={styles.backgroundBottom} />

        <View style={styles.hero}>
        <Text style={styles.heroKicker}>DodoZen</Text>
        <Text style={styles.heroTitle}>Bienvenue 👋</Text>
        <Text style={styles.heroSubtitle}>Suivi du sommeil et actions rapides.</Text>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('CreateBaby')}
        >
          <Text style={styles.secondaryButtonText}>Ajouter un bébé</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mes bébés</Text>
          <TouchableOpacity style={styles.pillButton} onPress={() => navigation.navigate('CreateBaby')}>
            <Text style={styles.pillButtonText}>+ Ajouter</Text>
          </TouchableOpacity>
        </View>
        {renderBabies()}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conseil du jour</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            Un nouveau-né a besoin de 16-17 heures de sommeil par jour. Suis les habitudes pour mieux comprendre les besoins de bébé.
          </Text>
        </View>
      </View>

      <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F3F6FF',
      position: 'relative',
    },
    backgroundTop: {
      position: 'absolute',
      top: -120,
      left: -80,
      width: 260,
      height: 260,
      backgroundColor: '#DCE9FF',
      borderRadius: 180,
      opacity: 0.7,
    },
    backgroundBottom: {
      position: 'absolute',
      bottom: -100,
      right: -60,
      width: 220,
      height: 220,
      backgroundColor: '#E8F4FF',
      borderRadius: 160,
      opacity: 0.8,
    },
    hero: {
      marginTop: 26,
      marginHorizontal: 20,
      padding: 20,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.7)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
      elevation: 6,
    },
    heroKicker: {
      fontSize: 13,
      color: '#6C7A92',
      marginBottom: 4,
    },
    heroTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: '#1E293B',
    },
    heroSubtitle: {
      fontSize: 14,
      color: '#52607A',
      marginTop: 6,
      marginBottom: 12,
    },
    secondaryButton: {
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(124,183,255,0.15)',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: 'rgba(124,183,255,0.4)',
    },
    secondaryButtonText: {
      color: '#1E6AF2',
      fontWeight: '700',
      fontSize: 14,
    },
    section: {
      paddingHorizontal: 20,
      paddingTop: 18,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#1E293B',
    },
    pillButton: {
      backgroundColor: 'rgba(124,183,255,0.16)',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'rgba(124,183,255,0.4)',
    },
    pillButtonText: {
      color: '#1E6AF2',
      fontSize: 12,
      fontWeight: '700',
    },
    babyGrid: {
      flexDirection: 'row',
      gap: 12,
      flexWrap: 'wrap',
    },
    babyCard: {
      width: cardWidth,
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderRadius: 16,
      padding: 16,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.06,
      shadowRadius: 14,
      elevation: 5,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.8)',
    },
    babyBadge: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: 'rgba(124,183,255,0.18)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    babyBadgeText: {
      fontSize: 24,
    },
    babyCardName: {
      fontSize: 14,
      fontWeight: '700',
      color: '#1E293B',
      marginBottom: 2,
    },
    babyCardAge: {
      fontSize: 12,
      color: '#5F6B7A',
    },
    loadingCard: {
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.8)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    loadingText: {
      marginTop: 8,
      color: '#52607A',
      fontSize: 13,
    },
    emptyCard: {
      backgroundColor: 'rgba(255,255,255,0.92)',
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.8)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 5,
    },
    emptyEmoji: {
      fontSize: 26,
      marginBottom: 6,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: '#1E293B',
      marginBottom: 4,
    },
    emptySubtitle: {
      fontSize: 13,
      color: '#52607A',
      marginBottom: 14,
      textAlign: 'center',
    },
    primaryButton: {
      backgroundColor: '#7CB7FF',
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 12,
      shadowColor: '#7CB7FF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 4,
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
    tipCard: {
      backgroundColor: 'rgba(255,255,255,0.92)',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.8)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    tipText: {
      fontSize: 13,
      color: '#1E293B',
      lineHeight: 20,
    },
    spacer: {
      height: 20,
    },
  });

