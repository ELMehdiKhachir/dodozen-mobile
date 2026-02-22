import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useSleepData } from '../hooks/useSleepData';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';
import BackgroundBubbles from '../components/BackgroundBubbles';

type Props = {
  navigation: any;
};

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen({ navigation }: Props) {
  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    loading,
    sessions,
    isSleeping,
    handleToggleSleep,
  } = useSleepData();

  const selectedBaby = babies.find(b => b.id === selectedBabyId);
  const otherBabies = babies.filter(b => b.id !== selectedBabyId);

  const getAgeInMonths = (birthDate: string) => {
    const birth = new Date(birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    return months;
  };

  const getLastSleepTime = (babyId?: number) => {
    const babyToCheck = babyId || selectedBabyId;
    const babySessions = sessions.filter(s => s.babyId === babyToCheck);
    if (babySessions.length === 0) return null;
    
    // Chercher une session aujourd'hui en priorité
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaySessions = babySessions.filter(s => {
      const sessionDate = new Date(s.start);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime() && s.end;
    });
    
    // Si session aujourd'hui, prendre la dernière
    const lastSession = todaySessions.length > 0 
      ? todaySessions[todaySessions.length - 1]
      : babySessions.filter(s => s.end).pop();
    
    if (!lastSession || !lastSession.end) return null;
    
    const minutesAgo = Math.floor((new Date().getTime() - new Date(lastSession.end).getTime()) / 60000);
    
    if (minutesAgo < 60) {
      return `il y a ${minutesAgo} min`;
    } else if (minutesAgo < 1440) {
      const hours = Math.floor(minutesAgo / 60);
      const mins = minutesAgo % 60;
      return mins > 0 ? `il y a ${hours}h ${mins}min` : `il y a ${hours}h`;
    } else {
      const days = Math.floor(minutesAgo / 1440);
      return `il y a ${days} jour${days > 1 ? 's' : ''}`;
    }
  };

  const handleBabyPress = (babyId: number) => {
    setSelectedBabyId(babyId);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#9C6FDE" size="large" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (babies.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <BackgroundBubbles />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Bonjour 👋</Text>
            <Text style={styles.heroSubtitle}>Bienvenue sur DodoZen</Text>
          </View>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🍼</Text>
            <Text style={styles.emptyTitle}>Aucun bébé encore</Text>
            <Text style={styles.emptySubtitle}>Créez un profil pour commencer le suivi du sommeil</Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('CreateBaby')}
            >
              <Text style={styles.primaryButtonText}>Créer mon premier bébé</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const lastSleepMinutes = getLastSleepTime();
  const selectedBabySessions = sessions.filter(s => s.babyId === selectedBabyId);
  const isBabyAsleep = selectedBabySessions.some(s => s.isOngoing);
  const ongoingSession = selectedBabySessions.find(s => s.isOngoing);
  const ongoingDuration = ongoingSession 
    ? Math.floor((new Date().getTime() - new Date(ongoingSession.start).getTime()) / 60000) 
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Bonjour 👋</Text>
          <Text style={styles.heroSubtitle}>Comment s'est passée la nuit ?</Text>
          {selectedBaby && lastSleepMinutes !== null && (
            <Text style={styles.heroDetail}>Dernier dodo de {selectedBaby.name} {lastSleepMinutes}</Text>
          )}
        </View>

        {/* Selected Baby Card */}
        {selectedBaby && (
          <View style={styles.selectedBabyCard}>
            <View style={styles.selectedBabyHeader}>
              <View style={styles.selectedBabyAvatarContainer}>
                <Text style={styles.selectedBabyAvatar}>😴</Text>
                <Text style={styles.selectedBabySleepBadge}>💤</Text>
              </View>
              <View style={styles.selectedBabyInfo}>
                <Text style={styles.selectedBabyName}>
                  {selectedBaby.name} <Text style={styles.selectedBabyAge}>· {getAgeInMonths(selectedBaby.birthDate)} mois</Text>
                </Text>
                <Text style={styles.selectedBabyStatus}>
                  {isBabyAsleep 
                    ? `🌙 Dort depuis ${ongoingDuration} min` 
                    : `☀️ Éveillé`}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.followButton}
              onPress={() => navigation.navigate('SleepEvents', { babyId: selectedBaby.id })}
            >
              <Text style={styles.followButtonText}>Voir le suivi ›</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Other Babies */}
        {otherBabies.length > 0 && (
          <View style={styles.otherBabiesSection}>
            <Text style={styles.sectionTitle}>Autres bébés</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.otherBabiesList}
            >
              {otherBabies.map((baby) => (
                <TouchableOpacity
                  key={baby.id}
                  style={styles.otherBabyCard}
                  onPress={() => handleBabyPress(baby.id)}
                >
                  <Text style={styles.otherBabyAvatar}>👶</Text>
                  <Text style={styles.otherBabyName}>{baby.name}</Text>
                  <Text style={styles.otherBabyAge}>{getAgeInMonths(baby.birthDate)} mois</Text>
                  <TouchableOpacity 
                    style={styles.otherBabyFollowButton}
                    onPress={() => navigation.navigate('SleepEvents', { babyId: baby.id })}
                  >
                    <Text style={styles.otherBabyFollowText}>Voir le suivi ›</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.addBabyCard}
                onPress={() => navigation.navigate('CreateBaby')}
              >
                <Text style={styles.addBabyIcon}>+</Text>
                <Text style={styles.addBabyText}>Ajouter</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}

        {/* Main Action Button */}
        <TouchableOpacity
          style={styles.mainActionButton}
          onPress={handleToggleSleep}
          activeOpacity={0.8}
        >
          <Text style={styles.mainActionIcon}>🌙💤</Text>
          <Text style={styles.mainActionText}>Démarrer le sommeil ›</Text>
        </TouchableOpacity>

        {/* Insight Card */}
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>🌱</Text>
          <Text style={styles.insightText}>
            À cet âge, des journées irrégulières sont normales. Faites-vous confiance.
          </Text>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5EBFF',
    },
    scrollContent: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.xl,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: SPACING.md,
      fontSize: 14,
      color: '#666',
    },
    hero: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderRadius: RADIUS.xl,
      padding: SPACING.xl,
      marginBottom: SPACING.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 5,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    heroTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: '#2D2D2D',
      marginBottom: SPACING.xs,
    },
    heroSubtitle: {
      fontSize: 16,
      color: '#666',
      marginBottom: SPACING.xs,
    },
    heroDetail: {
      fontSize: 14,
      color: '#999',
      marginTop: SPACING.xs,
    },
    selectedBabyCard: {
      backgroundColor: 'rgba(197, 222, 255, 0.4)',
      borderRadius: RADIUS.xl,
      padding: SPACING.xl,
      marginBottom: SPACING.lg,
      borderWidth: 2,
      borderColor: 'rgba(156, 111, 222, 0.2)',
      shadowColor: '#9C6FDE',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 4,
    },
    selectedBabyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.lg,
    },
    selectedBabyAvatarContainer: {
      position: 'relative',
      marginRight: SPACING.md,
    },
    selectedBabyAvatar: {
      fontSize: 52,
    },
    selectedBabySleepBadge: {
      position: 'absolute',
      top: -4,
      right: -8,
      fontSize: 20,
    },
    selectedBabyInfo: {
      flex: 1,
    },
    selectedBabyName: {
      fontSize: 18,
      fontWeight: '700',
      color: '#2D2D2D',
      marginBottom: SPACING.xs,
    },
    selectedBabyAge: {
      fontSize: 14,
      fontWeight: '400',
      color: '#666',
    },
    selectedBabyStatus: {
      fontSize: 15,
      color: '#555',
    },
    followButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      paddingVertical: SPACING.md,
      borderRadius: RADIUS.lg,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
    followButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#7CB7FF',
    },
    otherBabiesSection: {
      marginBottom: SPACING.xl,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#2D2D2D',
      marginBottom: SPACING.md,
    },
    otherBabiesList: {
      flexDirection: 'row',
      gap: SPACING.md,
      paddingRight: SPACING.lg,
    },
    otherBabyCard: {
      width: 140,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    otherBabyAvatar: {
      fontSize: 40,
      marginBottom: SPACING.sm,
    },
    otherBabyName: {
      fontSize: 15,
      fontWeight: '700',
      color: '#2D2D2D',
      marginBottom: 2,
    },
    otherBabyAge: {
      fontSize: 12,
      color: '#999',
      marginBottom: SPACING.md,
    },
    otherBabyFollowButton: {
      backgroundColor: 'rgba(124, 183, 255, 0.15)',
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
    },
    otherBabyFollowText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#7CB7FF',
    },
    addBabyCard: {
      width: 140,
      backgroundColor: 'rgba(255, 255, 255, 0.7)',
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(124, 183, 255, 0.3)',
      borderStyle: 'dashed',
    },
    addBabyIcon: {
      fontSize: 32,
      color: '#7CB7FF',
      marginBottom: SPACING.sm,
    },
    addBabyText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#7CB7FF',
    },
    mainActionButton: {
      backgroundColor: 'rgba(156, 111, 222, 0.25)',
      borderRadius: RADIUS.xl,
      paddingVertical: SPACING.xl,
      paddingHorizontal: SPACING.xl,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.lg,
      shadowColor: '#9C6FDE',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 5,
      borderWidth: 1,
      borderColor: 'rgba(156, 111, 222, 0.3)',
    },
    mainActionIcon: {
      fontSize: 24,
      marginRight: SPACING.sm,
    },
    mainActionText: {
      fontSize: 17,
      fontWeight: '700',
      color: '#2D2D2D',
    },
    insightCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 2,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    insightIcon: {
      fontSize: 28,
      marginRight: SPACING.md,
    },
    insightText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: '#555',
    },
    emptyCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderRadius: RADIUS.xl,
      padding: SPACING.xl * 2,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 5,
      marginTop: SPACING.xl,
    },
    emptyEmoji: {
      fontSize: 56,
      marginBottom: SPACING.lg,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: '#2D2D2D',
      marginBottom: SPACING.sm,
    },
    emptySubtitle: {
      fontSize: 14,
      color: '#666',
      textAlign: 'center',
      marginBottom: SPACING.xl,
      paddingHorizontal: SPACING.lg,
    },
    primaryButton: {
      backgroundColor: '#9C6FDE',
      paddingHorizontal: SPACING.xl,
      paddingVertical: SPACING.lg,
      borderRadius: RADIUS.lg,
      shadowColor: '#9C6FDE',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 4,
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    spacer: {
      height: SPACING.xl * 2,
    },
  });

