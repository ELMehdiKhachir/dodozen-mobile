import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SleepSession } from '../utils/sleepSessions';

type Props = {
  sessions: SleepSession[];
  selectedDate: Date;
  onSessionPress: (session: SleepSession) => void;
};

const HOUR_HEIGHT = 60; // pixels par heure
const TIMELINE_HEIGHT = 24 * HOUR_HEIGHT; // 24h

const SleepTimelineDay: React.FC<Props> = ({ sessions, selectedDate, onSessionPress }) => {
  // Filtrer les sessions qui intersectent le jour sélectionné
  const daySessions = sessions.filter(session => {
    const sessionStart = session.start;
    const sessionEnd = session.end || new Date();

    const dayStart = new Date(selectedDate);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(selectedDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Une session intersecte le jour si elle commence avant la fin du jour
    // et finit après le début du jour
    return sessionStart <= dayEnd && sessionEnd >= dayStart;
  });

  const renderHourLabels = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      hours.push(
        <View key={i} style={styles.hourLabel}>
          <Text style={styles.hourText}>
            {i.toString().padStart(2, '0')}:00
          </Text>
        </View>
      );
    }
    return hours;
  };

  const renderSleepBlocks = () => {
    return daySessions.map((session, index) => {
      const sessionStart = session.start;
      const sessionEnd = session.end || new Date();

      const dayStart = new Date(selectedDate);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(selectedDate);
      dayEnd.setHours(23, 59, 59, 999);

      // Calculer les positions dans la journée (tronquées au jour)
      const effectiveStart = sessionStart < dayStart ? dayStart : sessionStart;
      const effectiveEnd = sessionEnd > dayEnd ? dayEnd : sessionEnd;

      const startMinutes = (effectiveStart.getTime() - dayStart.getTime()) / (1000 * 60);
      const endMinutes = (effectiveEnd.getTime() - dayStart.getTime()) / (1000 * 60);

      const top = (startMinutes / 60) * HOUR_HEIGHT;
      const height = ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT;

      const duration = Math.floor((effectiveEnd.getTime() - effectiveStart.getTime()) / (1000 * 60));

      return (
        <TouchableOpacity
          key={`${session.startEventId}-${index}`}
          style={[
            styles.sleepBlock,
            {
              top,
              height: Math.max(height, 20), // minimum 20px height
            },
            session.isOngoing && styles.ongoingBlock,
          ]}
          onPress={() => onSessionPress(session)}
        >
          <Text style={styles.sleepBlockText}>
            {duration}min
          </Text>
          {session.isOngoing && (
            <Text style={styles.ongoingText}>En cours</Text>
          )}
        </TouchableOpacity>
      );
    });
  };

  const formatSelectedDate = () => {
    return selectedDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Timeline du {formatSelectedDate()}
      </Text>

      <View style={styles.timelineContainer}>
        {/* Labels des heures */}
        <View style={styles.hourLabels}>
          {renderHourLabels()}
        </View>

        {/* Timeline avec blocs de sommeil */}
        <ScrollView
          style={styles.timeline}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.timelineContent, { height: TIMELINE_HEIGHT }]}>
            {/* Lignes horaires */}
            {Array.from({ length: 24 }, (_, i) => (
              <View
                key={i}
                style={[styles.hourLine, { top: i * HOUR_HEIGHT }]}
              />
            ))}

            {/* Blocs de sommeil */}
            {renderSleepBlocks()}
          </View>
        </ScrollView>
      </View>

      <Text style={styles.legend}>
        Appuyez sur un bloc pour modifier la session
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
    color: '#2c3e50',
  },
  timelineContainer: {
    flexDirection: 'row',
    height: 400, // hauteur fixe pour la timeline
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  hourLabels: {
    width: 60,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#e9ecef',
  },
  hourLabel: {
    height: HOUR_HEIGHT,
    justifyContent: 'flex-start',
    paddingTop: 4,
    paddingLeft: 4,
  },
  hourText: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },
  timeline: {
    flex: 1,
  },
  timelineContent: {
    position: 'relative',
    width: '100%',
  },
  hourLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#e9ecef',
  },
  sleepBlock: {
    position: 'absolute',
    left: 4,
    right: 4,
    backgroundColor: '#007bff',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  ongoingBlock: {
    backgroundColor: '#28a745',
    borderWidth: 2,
    borderColor: '#ffc107',
  },
  sleepBlockText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  ongoingText: {
    color: '#fff',
    fontSize: 10,
    marginTop: 2,
  },
  legend: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default SleepTimelineDay;