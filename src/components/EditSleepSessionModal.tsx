import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Button,
  Platform,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SleepSession } from '../utils/sleepSessions';

let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

type Props = {
  visible: boolean;
  session: SleepSession | null;
  onClose: () => void;
  onSave: (payload: {
    startTimestamp?: string;
    endTimestamp?: string;
    note?: string;
  }) => void;
};

type PickerTarget = 'start' | 'end' | null;

const EditSleepSessionModal: React.FC<Props> = ({
  visible,
  session,
  onClose,
  onSave,
}) => {
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);

  // Android: on affiche le picker seulement quand on le demande
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [note, setNote] = useState('');


  useEffect(() => {
    if (session) {
      setStart(session.start);
      setEnd(session.end);
      setNote(session.note ?? '');
    } else {
      setStart(null);
      setEnd(null);
    }
    setPickerTarget(null);
  }, [session, visible]);

  if (!visible || !session || !start) return null;

  const closePicker = () => setPickerTarget(null);

  const handleChange = (event: any, selectedDate?: Date) => {
    // ANDROID: fermer systématiquement après action (set/dismiss)
    if (Platform.OS === 'android') {
      closePicker();
    }

    // cancel
    if (event?.type === 'dismissed') return;

    // ok
    if (event?.type === 'set' && selectedDate) {
      if (pickerTarget === 'start') setStart(selectedDate);
      if (pickerTarget === 'end') setEnd(selectedDate);
      return;
    }

    // iOS (event.type souvent undefined)
    if (Platform.OS === 'ios' && selectedDate) {
      if (pickerTarget === 'start') setStart(selectedDate);
      if (pickerTarget === 'end') setEnd(selectedDate);
    }
  };

  const handleSave = () => {
  if (!start) return;

  if (end && end.getTime() <= start.getTime()) {
    alert(
      "L'heure de fin doit être postérieure à l'heure de début"
    );
    return;
  }

  onSave({
    startTimestamp: start.toISOString(),
    endTimestamp: end?.toISOString(),
    note: note.trim() || undefined,
  });
};


  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Modifier la session</Text>

          {/* START */}
          <Text style={styles.label}>Début</Text>

          {Platform.OS === 'ios' ? (
            <View style={styles.inlinePicker}>
              <DateTimePicker
                value={start}
                mode="time"
                is24Hour
                display="spinner"
                onChange={(e: any, d?: Date) => {
                  setPickerTarget('start');
                  handleChange(e, d);
                }}
              />
            </View>
          ) : (
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setPickerTarget('start')}
            >
              <Text style={styles.timeButtonText}>
                {formatTime(start)} (modifier)
              </Text>
            </TouchableOpacity>
          )}

          {/* END (si session terminée) */}
          {end && (
            <>
              <Text style={styles.label}>Fin</Text>

              {Platform.OS === 'ios' ? (
                <View style={styles.inlinePicker}>
                  <DateTimePicker
                    value={end}
                    mode="time"
                    is24Hour
                    display="spinner"
                    onChange={(e: any, d?: Date) => {
                      setPickerTarget('end');
                      handleChange(e, d);
                    }}
                  />
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => setPickerTarget('end')}
                >
                  <Text style={styles.timeButtonText}>
                    {formatTime(end)} (modifier)
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {/* ANDROID: picker overlay */}
          {Platform.OS === 'android' && pickerTarget && (
            <DateTimePicker
              value={pickerTarget === 'start' ? start : (end ?? start)}
              mode="time"
              is24Hour
              display="default"
              onChange={handleChange}
            />
          )}

          <Text style={styles.label}>Note</Text>
            <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Ex: Réveil difficile, pleurs…"
            maxLength={255}
            multiline
            style={styles.textArea}
            />


          <View style={styles.actions}>
            <Button
              title="Annuler"
              onPress={() => {
                closePicker();
                onClose();
              }}
            />
            <Button title="Enregistrer" onPress={handleSave} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 16,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 12,
  },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  timeButton: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fafafa',
  },
  timeButtonText: {
    fontWeight: '600',
  },
  inlinePicker: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#eee',
  },
  textArea: {
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 6,
  padding: 8,
  minHeight: 60,
},

});

export default EditSleepSessionModal;
