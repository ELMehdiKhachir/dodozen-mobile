import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useSleepData } from '../hooks/useSleepData';
import { SleepSession } from '../utils/sleepSessions';
import BackgroundBubbles from '../components/BackgroundBubbles';
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../theme';

let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SleepEvents'>;

const SleepEventsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const params = route.params as { babyId?: number } | undefined;

  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    loading,
    sessions,
    advancedStats,
    selectedDate,
    setSelectedDate,
    isSleeping,
    handleToggleSleep,
    handleDeleteSession,
    handleEditSession,
  } = useSleepData();

  const [showBabySelector, setShowBabySelector] = useState(false);
  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [editingNote, setEditingNote] = useState('');
  const [editingStartTime, setEditingStartTime] = useState('');
  const [editingEndTime, setEditingEndTime] = useState('');
  const [editingStartDate, setEditingStartDate] = useState<Date | null>(null);
  const [editingEndDate, setEditingEndDate] = useState<Date | null>(null);
  const [activePicker, setActivePicker] = useState<
    'start-date' | 'start-time' | 'end-date' | 'end-time' | null
  >(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  React.useEffect(() => {
    if (params?.babyId && babies.length > 0 && selectedBabyId !== params.babyId) {
      setSelectedBabyId(params.babyId);
    }
  }, [params?.babyId, babies.length]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const selectedBaby = babies.find(b => b.id === selectedBabyId);
  const todaySessions = sessions.filter(session => {
    if (!session.start) return false;
    const sessionDate = new Date(session.start);
    return (
      sessionDate.getFullYear() === selectedDate.getFullYear() &&
      sessionDate.getMonth() === selectedDate.getMonth() &&
      sessionDate.getDate() === selectedDate.getDate()
    );
  });

  const totalSleepMinutes = todaySessions
    .filter(s => !s.isOngoing)
    .reduce((sum, s) => sum + (s.durationMin || 0), 0);

  const getAgeInMonths = () => {
    if (!selectedBaby?.birthDate) return '';
    const birthDate = new Date(selectedBaby.birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birthDate.getFullYear()) * 12 + (now.getMonth() - birthDate.getMonth());
    return months > 0 ? `${months} mois` : 'Nouveau-né';
  };

  const ongoingSession = sessions.find(s => s.isOngoing && s.babyId === selectedBabyId);
  const ongoingDuration = ongoingSession
    ? Math.floor((Date.now() - new Date(ongoingSession.start).getTime()) / 60000)
    : 0;

  const handleEditSessionUI = (session: SleepSession) => {
    if (session.isOngoing) return;
    setEditingSession(session);
    setEditingNote(session.note || '');
    const startTime = session.start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    const endTime = session.end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    setEditingStartTime(startTime);
    setEditingEndTime(endTime);
    setEditingStartDate(new Date(session.start));
    setEditingEndDate(new Date(session.end));
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editingSession) return;
    
    try {
      const startDate = new Date(editingStartDate ?? editingSession.start);
      const endDate = new Date(editingEndDate ?? editingSession.end);

      const [startHour, startMin] = editingStartTime.split(':').map(Number);
      const [endHour, endMin] = editingEndTime.split(':').map(Number);

      startDate.setHours(startHour || 0, startMin || 0, 0, 0);
      endDate.setHours(endHour || 0, endMin || 0, 0, 0);

      if (endDate.getTime() <= startDate.getTime()) {
        alert("L'heure de fin doit être postérieure à l'heure de début");
        return;
      }

      const payload: any = {};
      if (startDate.getTime() !== editingSession.start.getTime()) {
        payload.startTimestamp = startDate.toISOString();
      }
      if (endDate.getTime() !== editingSession.end.getTime()) {
        payload.endTimestamp = endDate.toISOString();
      }
      if (editingNote !== editingSession.note) {
        payload.note = editingNote;
      }

      if (Object.keys(payload).length === 0) {
        alert('Aucun changement à enregistrer');
        return;
      }

      console.log('Enregistrement session:', payload);
      await handleEditSession(editingSession, payload);
      alert('✓ Session enregistrée!');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      alert('Erreur lors de la modification de la session');
    } finally {
      setEditModalVisible(false);
      setEditingSession(null);
      setEditingNote('');
      setEditingStartTime('');
      setEditingEndTime('');
      setEditingStartDate(null);
      setEditingEndDate(null);
      setActivePicker(null);
    }
  };

  const handlePickerChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }

    if (!selectedDate) return;

    const parseTime = (value: string) => {
      const [h, m] = value.split(':').map(Number);
      return { h: Number.isFinite(h) ? h : 0, m: Number.isFinite(m) ? m : 0 };
    };

    if (activePicker === 'start-date') {
      const base = new Date(editingStartDate ?? editingSession?.start ?? selectedDate);
      const { h, m } = parseTime(editingStartTime);
      base.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      base.setHours(h, m, 0, 0);
      setEditingStartDate(base);
      return;
    }

    if (activePicker === 'end-date') {
      const base = new Date(editingEndDate ?? editingSession?.end ?? selectedDate);
      const { h, m } = parseTime(editingEndTime);
      base.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      base.setHours(h, m, 0, 0);
      setEditingEndDate(base);
      return;
    }

    if (activePicker === 'start-time') {
      const base = new Date(editingStartDate ?? editingSession?.start ?? selectedDate);
      base.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
      setEditingStartDate(base);
      setEditingStartTime(
        selectedDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
      return;
    }

    if (activePicker === 'end-time') {
      const base = new Date(editingEndDate ?? editingSession?.end ?? selectedDate);
      base.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
      setEditingEndDate(base);
      setEditingEndTime(
        selectedDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    }
  };

  const startDisplayDate = editingSession
    ? editingStartDate ?? editingSession.start
    : null;
  const endDisplayDate = editingSession
    ? editingEndDate ?? editingSession.end
    : null;

  // Calculate edited duration dynamically based on modified dates/times
  const getEditedDuration = () => {
    if (!startDisplayDate || !endDisplayDate) return 0;
    const diffMs = new Date(endDisplayDate).getTime() - new Date(startDisplayDate).getTime();
    return Math.floor(diffMs / 60000); // convert to minutes
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const getDurationText = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundBubbles />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header - Integrated Baby Context */}
        <View style={styles.headerSection}>
          <TouchableOpacity
            style={styles.babyContextButton}
            onPress={() => setShowBabySelector(true)}
            activeOpacity={0.6}
          >
            <Text style={styles.babyEmoji}>{selectedBaby?.avatar || '👶'}</Text>
            <View style={styles.babyInfo}>
              <Text style={styles.babyMainText}>
                {selectedBaby?.name || 'Bébé'} <Text style={styles.babyAge}>· {getAgeInMonths()}</Text>
              </Text>
              <Text style={styles.babyStatusText}>
                {isSleeping 
                  ? `😴 ${selectedBaby?.name || 'Bébé'} dort depuis ${ongoingDuration} min` 
                  : `☀️ ${selectedBaby?.name || 'Bébé'} est éveillé`}
              </Text>
            </View>
            <View style={styles.babyChangeIndicator}>
              <Text style={styles.babyChangeArrow}>▼</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Date Navigation */}
        <View style={styles.dateNavigationSection}>
          <TouchableOpacity 
            onPress={() => setSelectedDate(new Date(selectedDate.getTime() - 86400000))}
            style={styles.dateNavButton}
          >
            <Text style={styles.dateNavArrow}>‹</Text>
          </TouchableOpacity>
          
          <View style={styles.dateDisplay}>
            <Text style={styles.dateLabel}>Suivi du jour</Text>
            <Text style={styles.dateText}>
              {selectedDate.toLocaleDateString('fr-FR', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
              })}
            </Text>
            {selectedDate.toDateString() === new Date().toDateString() && (
              <View style={styles.todayBadge}>
                <Text style={styles.todayBadgeText}>Aujourd'hui</Text>
              </View>
            )}
          </View>
          
          <TouchableOpacity 
            onPress={() => setSelectedDate(new Date(selectedDate.getTime() + 86400000))}
            style={styles.dateNavButton}
          >
            <Text style={styles.dateNavArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Primary Action Button - Biggest Visual Focus */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.primaryButton, isSleeping && styles.primaryButtonAwake]}
            onPress={() => handleToggleSleep(selectedBabyId || 0)}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonIcon}>{isSleeping ? '☀️' : '🌙'}</Text>
            <View style={styles.primaryButtonContent}>
              <Text style={styles.primaryButtonText}>
                {isSleeping ? 'Marquer comme éveillé' : 'Démarrer le sommeil'}
              </Text>
              <Text style={styles.primaryButtonSubtext}>
                {isSleeping ? 'Bébé en cours de réveil' : 'Nouvelle session'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Today's Timeline - Clear & Readable */}
        <View style={styles.eventsSection}>
          <Text style={styles.sectionTitle}>Événements d'aujourd'hui</Text>
          
          {todaySessions.length === 0 ? (
            <View style={styles.emptyStateCard}>
              <Text style={styles.emptyStateEmoji}>😴</Text>
              <Text style={styles.emptyStateText}>Aucun événement enregistré pour le moment</Text>
            </View>
          ) : (
            <View style={styles.eventsList}>
              {todaySessions.map((session, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.eventCard,
                    session.isOngoing && styles.eventCardOngoing,
                    !session.isOngoing && styles.eventCardEditable,
                  ]}
                  onPress={() => !session.isOngoing && handleEditSessionUI(session)}
                  activeOpacity={0.7}
                >
                  {/* Left: Icon */}
                  <View style={styles.eventIcon}>
                    <Text style={styles.eventEmoji}>{session.isAwake ? '☀️' : '🌙'}</Text>
                  </View>

                  {/* Center: Time & Duration */}
                  <View style={styles.eventMiddle}>
                    <Text style={styles.eventTime}>
                      {formatTime(new Date(session.start))} {!session.isOngoing && session.end && (
                        <>→ {formatTime(new Date(session.end))}</>
                      )}
                    </Text>
                    {session.note && (
                      <Text style={styles.eventNote} numberOfLines={1}>📝 {session.note}</Text>
                    )}
                  </View>

                  {/* Right: Duration Badge + Edit Indicator */}
                  <View style={styles.eventRight}>
                    {(session.durationMin || 0) > 0 && (
                      <View style={styles.eventDurationBadge}>
                        <Text style={styles.eventDuration}>
                          {getDurationText(session.durationMin || 0)}
                        </Text>
                      </View>
                    )}
                    {!session.isOngoing && (
                      <Text style={styles.eventEditHint}>Modifier</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Daily Summary - Only 3 Key Metrics */}
        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>Résumé du jour</Text>
          <View style={styles.summaryCardClean}>
            {/* Metric 1: Total Sleep */}
            <View style={styles.metricBox}>
              <Text style={styles.metricEmoji}>🌙</Text>
              <Text style={styles.metricLabel}>Total sommeil</Text>
              <Text style={styles.metricValue}>
                {Math.floor(totalSleepMinutes / 60)}h {totalSleepMinutes % 60}m
              </Text>
            </View>

            {/* Divider */}
            <View style={styles.metricDivider} />

            {/* Metric 2: Sessions */}
            <View style={styles.metricBox}>
              <Text style={styles.metricEmoji}>😴</Text>
              <Text style={styles.metricLabel}>Sessions</Text>
              <Text style={styles.metricValue}>
                {todaySessions.filter(s => !s.isAwake).length}
              </Text>
            </View>

            {/* Divider */}
            <View style={styles.metricDivider} />

            {/* Metric 3: Last Sleep */}
            <View style={styles.metricBox}>
              <Text style={styles.metricEmoji}>⏰</Text>
              <Text style={styles.metricLabel}>Dernier dodo</Text>
              <Text style={styles.metricValue}>
                {todaySessions.length > 0 ? 'Il y a peu' : '—'}
              </Text>
            </View>
          </View>
        </View>

        {/* Reassuring Insight - Non-Judgmental */}
        <View style={styles.insightSection}>
          <View style={styles.insightBox}>
            <Text style={styles.insightLeadingEmoji}>🌱</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightMessage}>
                Encore une journée courte pour <Text style={styles.insightBabyName}>{selectedBaby?.name || 'bébé'}</Text>, mais c'est tout à fait normal à cet âge.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Baby Selector Modal */}
      <Modal visible={showBabySelector} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowBabySelector(false)}
        >
          <TouchableOpacity
            style={styles.babySelectorModalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.babySelectorHeader}>
              <Text style={styles.babySelectorTitle}>Sélectionner un bébé</Text>
              <TouchableOpacity 
                style={styles.babySelectorCloseButton}
                onPress={() => setShowBabySelector(false)}
              >
                <Text style={styles.babySelectorCloseIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.babySelectorList}
              contentContainerStyle={styles.babySelectorListContent}
              showsVerticalScrollIndicator={false}
            >
              {babies.map((baby, index) => {
                const isSelected = selectedBabyId === baby.id;
                const babyAge = baby.birthDate
                  ? Math.floor(
                      (new Date().getTime() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30)
                    )
                  : 0;
                const isSleeping = sessions.some(s => s.isOngoing && s.babyId === baby.id);
                
                return (
                  <View key={baby.id}>
                    <TouchableOpacity
                      style={[
                        styles.babySelectorCard,
                        isSelected && styles.babySelectorCardSelected,
                      ]}
                      onPress={() => {
                        setSelectedBabyId(baby.id);
                        setShowBabySelector(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.babySelectorCardContent}>
                        <View style={styles.babySelectorAvatarContainer}>
                          <Text style={styles.babySelectorAvatar}>{baby.avatar || '👶'}</Text>
                          {isSleeping && (
                            <Text style={styles.babySelectorSleepBadge}>💤</Text>
                          )}
                        </View>
                        <View style={styles.babySelectorInfo}>
                          <View style={styles.babySelectorNameRow}>
                            <Text style={styles.babySelectorName}>{baby.name}</Text>
                            <Text style={styles.babySelectorAge}>· {babyAge} mois</Text>
                          </View>
                          <Text style={styles.babySelectorStatus}>
                            {isSleeping ? 'Dort' : 'Éveillé'}
                          </Text>
                        </View>
                        {isSelected ? (
                          <Text style={styles.babySelectorCheckmark}>✓</Text>
                        ) : (
                          <Text style={styles.babySelectorArrow}>›</Text>
                        )}
                      </View>
                    </TouchableOpacity>

                    {isSelected && advancedStats && (
                      <View style={styles.babySelectorInsight}>
                        <Text style={styles.babySelectorInsightText}>
                          {advancedStats.insightMessage || `Encore une journée courte pour ${baby.name}, mais c'est tout à fait normal à cet âge.`}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Edit Session Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.editModalOverlay}>
          <Pressable
            style={styles.editModalBackdrop}
            onPress={() => setEditModalVisible(false)}
          />
          <ScrollView
            style={styles.editModalScrollView}
            contentContainerStyle={styles.editModalScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.editModalContent}>
              {/* Header with title and close button */}
              <View style={styles.modalHeader}>
                <Text style={styles.editModalTitle}>Modifier la session</Text>
                <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Sleep Info Section */}
              {editingSession && (
                <View style={styles.sleepInfoSection}>
                  <View style={styles.sleepInfoHeader}>
                    <Text style={styles.sleepInfoIcon}>🌙</Text>
                    <View style={styles.sleepInfoText}>
                      <Text style={styles.sleepInfoTitle}>Sommeil</Text>
                      <Text style={styles.sleepInfoDate}>
                        {startDisplayDate?.toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                        })}
                        {endDisplayDate && startDisplayDate &&
                          endDisplayDate.toDateString() !== startDisplayDate.toDateString() &&
                          ` - ${endDisplayDate.toLocaleDateString('fr-FR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                          })}`}
                      </Text>
                    </View>
                  </View>

                  {/* Time picker section */}
                  <View style={styles.timePickerSection}>
                    {/* Start time */}
                    <View style={styles.timePickerGroup}>
                      <TouchableOpacity
                        style={styles.timeDisplay}
                        onPress={() =>
                          setActivePicker(prev =>
                            prev === 'start-date' ? null : 'start-date'
                          )
                        }
                        activeOpacity={0.7}
                      >
                        <Text style={styles.timeIcon}>📅</Text>
                        <Text style={styles.timeValue}>{editingStartTime}</Text>
                        <Text style={styles.timeDate}>
                          {startDisplayDate?.toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                          })}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Hour and minute inputs */}
                    <View style={styles.timeInputsRow}>
                      <TextInput
                        style={styles.timeInputSmall}
                        placeholder="HH"
                        placeholderTextColor="rgba(0,0,0,0.3)"
                        value={editingStartTime.split(':')[0] || ''}
                        onChangeText={(val) => {
                          const min = editingStartTime.split(':')[1] || '00';
                          setEditingStartTime(`${val.padStart(2, '0')}:${min}`);
                        }}
                        maxLength={2}
                        keyboardType="decimal-pad"
                      />
                      <Text style={styles.timeSeparator}>:</Text>
                      <TextInput
                        style={styles.timeInputSmall}
                        placeholder="MM"
                        placeholderTextColor="rgba(0,0,0,0.3)"
                        value={editingStartTime.split(':')[1] || ''}
                        onChangeText={(val) => {
                          const hour = editingStartTime.split(':')[0] || '00';
                          setEditingStartTime(`${hour}:${val.padStart(2, '0')}`);
                        }}
                        maxLength={2}
                        keyboardType="decimal-pad"
                      />
                    </View>

                    {DateTimePicker && activePicker && (
                      <View style={styles.datePickerContainer}>
                        <DateTimePicker
                          value={
                            activePicker.startsWith('start')
                              ? editingStartDate ?? editingSession.start
                              : editingEndDate ?? editingSession.end
                          }
                          mode={activePicker.endsWith('date') ? 'date' : 'time'}
                          is24Hour
                          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                          onChange={handlePickerChange}
                        />
                      </View>
                    )}

                    {/* End time */}
                    <View style={styles.timePickerGroup}>
                      <TouchableOpacity
                        style={styles.timeDisplay}
                        onPress={() =>
                          setActivePicker(prev =>
                            prev === 'end-date' ? null : 'end-date'
                          )
                        }
                        activeOpacity={0.7}
                      >
                        <Text style={styles.timeIcon}>📅</Text>
                        <Text style={styles.timeValue}>{editingEndTime}</Text>
                        <Text style={styles.timeDate}>
                          {endDisplayDate?.toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                          })}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* End hour and minute inputs */}
                    <View style={styles.timeInputsRow}>
                      <TextInput
                        style={styles.timeInputSmall}
                        placeholder="HH"
                        placeholderTextColor="rgba(0,0,0,0.3)"
                        value={editingEndTime.split(':')[0] || ''}
                        onChangeText={(val) => {
                          const min = editingEndTime.split(':')[1] || '00';
                          setEditingEndTime(`${val.padStart(2, '0')}:${min}`);
                        }}
                        maxLength={2}
                        keyboardType="decimal-pad"
                      />
                      <Text style={styles.timeSeparator}>:</Text>
                      <TextInput
                        style={styles.timeInputSmall}
                        placeholder="MM"
                        placeholderTextColor="rgba(0,0,0,0.3)"
                        value={editingEndTime.split(':')[1] || ''}
                        onChangeText={(val) => {
                          const hour = editingEndTime.split(':')[0] || '00';
                          setEditingEndTime(`${hour}:${val.padStart(2, '0')}`);
                        }}
                        maxLength={2}
                        keyboardType="decimal-pad"
                      />
                    </View>

                    {/* Duration display */}
                    <Text style={styles.durationText}>
                      Durée: {Math.floor(getEditedDuration() / 60)}h {getEditedDuration() % 60}min
                    </Text>
                  </View>
                </View>
              )}

              {/* Note Section */}
              <View style={styles.noteSectionModal}>
                <Text style={styles.noteSectionTitle}>Note</Text>
                <View style={styles.noteInputContainer}>
                  <TextInput
                    style={styles.noteInputLarge}
                    placeholder="Ajouter une note..."
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    value={editingNote}
                    onChangeText={setEditingNote}
                    multiline
                  />
                </View>
              </View>

              {/* Duration display again for design */}
              {editingSession && (
                <Text style={styles.durationTextBottom}>
                  Durée: {Math.floor(getEditedDuration() / 60)}h {getEditedDuration() % 60}min
                </Text>
              )}

              {/* Action Buttons */}
              <View style={styles.editModalButtonsRow}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={async () => {
                    if (editingSession) {
                      await handleDeleteSession(editingSession);
                      setEditModalVisible(false);
                      setEditingSession(null);
                    }
                  }}
                >
                  <Text style={styles.deleteButtonText}>🗑 Supprimer</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveEdit}
                >
                  <Text style={styles.saveButtonText}>✓ Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl + 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: 16,
    color: COLORS.textSecondary,
    ...TYPOGRAPHY.body,
  },

  /* ===== HEADER SECTION ===== */
  headerSection: {
    marginBottom: SPACING.xl,
  },
  babyContextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(197, 222, 255, 0.3)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(197, 222, 255, 0.4)',
  },
  babyEmoji: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  babyInfo: {
    flex: 1,
  },
  babyMainText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    ...TYPOGRAPHY.heading,
  },
  babyAge: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  babyStatusText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
    ...TYPOGRAPHY.body,
  },
  babyChangeIndicator: {
    marginLeft: SPACING.md,
    paddingLeft: SPACING.sm,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(197, 222, 255, 0.5)',
  },
  babyChangeArrow: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },

  /* ===== DATE NAVIGATION ===== */
  dateNavigationSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  dateNavButton: {
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(197, 222, 255, 0.2)',
  },
  dateNavArrow: {
    fontSize: 24,
    color: COLORS.primary,
    fontWeight: '700',
  },
  dateDisplay: {
    alignItems: 'center',
    flex: 1,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'capitalize',
    marginBottom: SPACING.xs,
  },
  todayBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    marginTop: SPACING.xs,
  },
  todayBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  /* ===== ACTION SECTION ===== */
  actionSection: {
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
    gap: SPACING.sm,
  },
  primaryButtonAwake: {
    backgroundColor: '#FFC107',
  },
  primaryButtonIcon: {
    fontSize: 24,
  },
  primaryButtonContent: {
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    ...TYPOGRAPHY.button,
  },
  primaryButtonSubtext: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
    fontWeight: '500',
  },

  /* ===== EVENTS SECTION ===== */
  eventsSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    ...TYPOGRAPHY.heading,
  },
  emptyStateCard: {
    backgroundColor: 'rgba(197, 222, 255, 0.15)',
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(197, 222, 255, 0.3)',
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    ...TYPOGRAPHY.body,
  },
  eventsList: {
    gap: SPACING.md,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(197, 222, 255, 0.3)',
    ...SHADOWS.sm,
  },
  eventCardOngoing: {
    backgroundColor: 'rgba(197, 222, 255, 0.2)',
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  eventCardEditable: {
    // Subtle visual feedback for editable cards
  },
  eventCardClickable: {
    borderColor: 'rgba(197, 222, 255, 0.5)',
  },
  eventIcon: {
    marginRight: SPACING.md,
  },
  eventEmoji: {
    fontSize: 32, // Plus grand pour attirer l'œil
  },
  eventMiddle: {
    flex: 1,
  },
  eventTime: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    ...TYPOGRAPHY.body,
  },
  eventNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  eventRight: {
    marginLeft: SPACING.md,
    alignItems: 'center',
  },
  eventDurationBadge: {
    backgroundColor: 'rgba(197, 222, 255, 0.9)', // Très contrasté
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.sm + 2,
  },
  eventDuration: {
    fontSize: 14, // Plus grand
    fontWeight: '800', // Plus gras
    color: COLORS.primary,
    ...TYPOGRAPHY.caption,
  },
  eventEditHint: {
    fontSize: 10, // Encore plus petit
    color: COLORS.textSecondary, // Gris au lieu de bleu
    marginTop: SPACING.xs,
    fontWeight: '400',
    opacity: 0.4, // Encore plus discret
  },

  /* ===== SUMMARY SECTION ===== */
  summarySection: {
    marginBottom: SPACING.xl,
  },
  summaryCardClean: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(197, 222, 255, 0.2)',
    ...SHADOWS.sm,
  },
  metricBox: {
    alignItems: 'center',
    flex: 1,
  },
  metricEmoji: {
    fontSize: 24,
    marginBottom: SPACING.sm,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
    fontWeight: '500',
    ...TYPOGRAPHY.caption,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    ...TYPOGRAPHY.heading,
  },
  metricDivider: {
    width: 1,
    height: 45,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
  },

  /* ===== INSIGHT SECTION ===== */
  insightSection: {
    marginBottom: SPACING.xl * 2,
  },
  insightBox: {
    backgroundColor: 'rgba(144, 238, 144, 0.12)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(144, 238, 144, 0.5)',
  },
  insightLeadingEmoji: {
    fontSize: 28,
    marginRight: SPACING.md,
    marginTop: 2,
  },
  insightContent: {
    flex: 1,
  },
  insightMessage: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    fontWeight: '500',
    ...TYPOGRAPHY.body,
  },
  insightBabyName: {
    fontWeight: '700',
    color: COLORS.primary,
  },

  /* ===== MODAL STYLES ===== */
  /* ===== BABY SELECTOR MODAL STYLES (NEW DESIGN) ===== */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  babySelectorModalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: '88%',
    maxHeight: '75%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  babySelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  babySelectorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  babySelectorCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  babySelectorCloseIcon: {
    fontSize: 22,
    color: COLORS.textSecondary,
    fontWeight: '300',
  },
  babySelectorList: {
    flexGrow: 1,
  },
  babySelectorListContent: {
    paddingBottom: SPACING.lg,
  },
  babySelectorCard: {
    backgroundColor: 'rgba(197, 222, 255, 0.2)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(197, 222, 255, 0.3)',
  },
  babySelectorCardSelected: {
    backgroundColor: 'rgba(197, 222, 255, 0.4)',
    borderColor: 'rgba(197, 222, 255, 0.6)',
  },
  babySelectorCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  babySelectorAvatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  babySelectorAvatar: {
    fontSize: 48,
  },
  babySelectorSleepBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    fontSize: 18,
  },
  babySelectorInfo: {
    flex: 1,
  },
  babySelectorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  babySelectorName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  babySelectorAge: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  babySelectorStatus: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  babySelectorCheckmark: {
    fontSize: 28,
    color: COLORS.primary,
    fontWeight: '700',
  },
  babySelectorArrow: {
    fontSize: 32,
    color: COLORS.textSecondary,
    opacity: 0.4,
  },
  babySelectorInsight: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: -SPACING.sm,
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.xs,
  },
  babySelectorInsightText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },

  /* ===== OLD MODAL STYLES (DEPRECATED) ===== */
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACING.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    ...TYPOGRAPHY.heading,
  },
  modalCloseBtn: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  babyList: {
    paddingHorizontal: SPACING.lg,
  },
  babyListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  babyListItemSelected: {
    backgroundColor: 'rgba(197, 222, 255, 0.2)',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
  },
  babyListAvatar: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  babyListInfo: {
    flex: 1,
  },
  babyListName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    ...TYPOGRAPHY.heading,
  },
  babyListAge: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    ...TYPOGRAPHY.caption,
  },
  babyListCheckmark: {
    fontSize: 20,
    color: COLORS.primary,
    fontWeight: '700',
  },

  /* ===== EDIT MODAL STYLES (NEW DESIGN) ===== */
  editModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editModalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  editModalScrollView: {
    flex: 1,
    width: '100%',
  },
  editModalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  editModalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    width: '85%',
    maxHeight: '88%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  editModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  sleepInfoSection: {
    backgroundColor: 'rgba(197, 222, 255, 0.3)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sleepInfoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  sleepInfoIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  sleepInfoText: {
    flex: 1,
  },
  sleepInfoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  sleepInfoDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  timePickerSection: {
    gap: SPACING.sm,
  },
  timePickerGroup: {
    marginBottom: SPACING.sm,
  },
  timeDisplay: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timeIcon: {
    fontSize: 16,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  timeDate: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 'auto',
    textTransform: 'capitalize',
  },
  timeInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  datePickerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  timeInputSmall: {
    width: 45,
    borderWidth: 0,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
  },
  timeSeparator: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginHorizontal: SPACING.xs,
  },
  durationText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    fontWeight: '500',
  },
  durationTextBottom: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },
  noteSectionModal: {
    marginBottom: SPACING.md,
  },
  noteSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  noteInputContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: RADIUS.lg,
    padding: SPACING.xs,
  },
  noteInputLarge: {
    borderWidth: 0,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 13,
    minHeight: 60,
    textAlignVertical: 'top',
    color: COLORS.text,
  },
  editModalButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  modalButtonSave: {
    backgroundColor: COLORS.primary,
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    ...TYPOGRAPHY.button,
  },
  modalButtonTextCancel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    ...TYPOGRAPHY.button,
  },
});

export default SleepEventsScreen;
