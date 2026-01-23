import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SleepSession } from '../utils/sleepSessions';
import SleepSessionItem from './SleepSessionItem';

type GroupedSessions = Record<string, SleepSession[]>;

type Props = {
  groupedSessions: GroupedSessions;
  onDelete: (session: SleepSession) => void;
  onEdit: (session: SleepSession) => void;
};

const SleepSessionsList: React.FC<Props> = ({
  groupedSessions,
  onDelete,
  onEdit,
}) => {
  const dates = Object.keys(groupedSessions);

  if (dates.length === 0) {
    return (
      <Text style={styles.empty}>
        Aucune session enregistrée
      </Text>
    );
  }

  return (
    <View>
      {dates.map(date => (
        <View key={date}>
          <Text style={styles.dateTitle}>
            {new Date(date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>

          {groupedSessions[date].map(session => (
            <SleepSessionItem
              key={`${session.startEventId}-${session.start.toISOString()}`}
              session={session}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  empty: {
    textAlign: 'center',
    color: '#666',
    marginTop: 16,
  },
  dateTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#444',
  },
});

export default SleepSessionsList;
