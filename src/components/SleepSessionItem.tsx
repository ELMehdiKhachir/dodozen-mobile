import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SleepSession } from '../utils/sleepSessions';

type Props = {
  session: SleepSession;
  onDelete: (session: SleepSession) => void;
  onEdit: (session: SleepSession) => void;
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const formatDuration = (min: number | null) =>
  min === null ? 'En cours' : `${min} min`;

const SleepSessionItem: React.FC<Props> = ({
  session,
  onDelete,
  onEdit,
}) => {
  const handleDelete = () => {
  Alert.alert(
    'Supprimer la session',
    'Cette action est irréversible.',
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => onDelete(session),
      },
    ]
  );
};


  return (
    <View style={styles.card}>
      <Text style={styles.time}>
        ⏰ {formatTime(session.start)} →{' '}
        {session.end ? formatTime(session.end) : '…'}
      </Text>

      <Text style={styles.duration}>
        💤 {formatDuration(session.durationMin)}
      </Text>
        {session.note && (
        <Text style={styles.note}>
            📝 {session.note}
        </Text>
        )}


      {!session.isOngoing && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(session)}>
            <Text style={styles.edit}>✏️ Modifier</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete}>
            <Text style={styles.delete}>🗑️ Supprimer</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  time: { fontWeight: '600' },
  duration: { marginTop: 4 },
  actions: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'space-between',
  },
  edit: { color: '#007bff' },
  delete: { color: '#d9534f' },
  note: {
  marginTop: 4,
  fontStyle: 'italic',
  color: '#555',
},

});

export default SleepSessionItem;
