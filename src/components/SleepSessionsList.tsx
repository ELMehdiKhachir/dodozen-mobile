import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SleepSession } from '../utils/sleepSessions';
import SleepSessionItem from './SleepSessionItem';

type Props = {
  sessions: SleepSession[];
  onDelete: (session: SleepSession) => void;
  onEdit: (session: SleepSession) => void;
};

const SleepSessionsList: React.FC<Props> = ({
  sessions,
  onDelete,
  onEdit,
}) => {
  if (!sessions || sessions.length === 0) {
    return (
      <Text style={styles.empty}>
        Aucune session enregistrée
      </Text>
    );
  }

  return (
    <View>
      {sessions.map(session => (
        <SleepSessionItem
          key={session.startEventId}
          session={session}
          onDelete={onDelete}
          onEdit={onEdit}
        />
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
});

export default SleepSessionsList;
