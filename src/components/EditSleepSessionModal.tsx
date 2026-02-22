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
  ScrollView,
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

type PickerTarget = 'start-date' | 'start-time' | 'end-date' | 'end-time' | null;

const EditSleepSessionModal: React.FC<Props> = ({
  visible,
  session,
  onClose,
  onSave,
}) => {
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (session) {
      setStart(new Date(session.start));
      setEnd(session.end ? new Date(session.end) : null);
      setNote(session.note ?? '');
    } else {
      setStart(null);
      setEnd(null);
    }
    setPickerTarget(null);
  }, [session, visible]);

  if (!visible || !session || !start) return null;

  const closePicker = () => setPickerTarget(null);

  const handleDateTimeChange = (e: any, selectedDate?: Date) => {
    // Android: close picker after selection
    if (Platform.OS === 'android') {
      closePicker();
    }

    if (!selectedDate) return;

    if (pickerTarget === 'start-date') {
      const newStart = new Date(start);
      newStart.setFullYear(selectedDate.getFullYear());
      newStart.setMonth(selectedDate.getMonth());
      newStart.setDate(selectedDate.getDate());
      setStart(newStart);
    } else if (pickerTarget === 'start-time') {
      const newStart = new Date(start);
      newStart.setHours(selectedDate.getHours());
      newStart.setMinutes(selectedDate.getMinutes());
      setStart(newStart);
    } else if (pickerTarget === 'end-date' && end) {
      const newEnd = new Date(end);
      newEnd.setFullYear(selectedDate.getFullYear());
      newEnd.setMonth(selectedDate.getMonth());
      newEnd.setDate(selectedDate.getDate());
      setEnd(newEnd);
    } else if (pickerTarget === 'end-time' && end) {
      const newEnd = new Date(end);
      newEnd.setHours(selectedDate.getHours());
      newEnd.setMinutes(selectedDate.getMinutes());
      setEnd(newEnd);
    }
  };

  const handleSave = () => {
    if (!start) return;

    if (end && end.getTime() <= start.getTime()) {
      alert("L'heure de fin doit être postérieure à l'heure de début");
      return;
    }

    onSave({
      startTimestamp: start.toISOString(),
      endTimestamp: end?.toISOString(),
      note: note.trim() || undefined,
    });
  };

  const formatDate = (d: Date) => d.toLocaleDateString('fr-FR');
  const formatTime = (d: Date) =>
    d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const formatDateTime = (d: Date) => `${formatDate(d)} ${formatTime(d)}`;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView style={styles.scrollView}>
            <Text style={styles.title}>Modifier la session</Text>

            {/* START DATE & TIME */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Début</Text>
              
              {Platform.OS === 'ios' ? (
                <>
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Date:</Text>
                    <DateTimePicker
                      value={start}
                      mode="date"
                      display="spinner"
                      onChange={(e: any, d?: Date) => {
                        if (d) {
                          const newStart = new Date(start);
                          newStart.setFullYear(d.getFullYear());
                          newStart.setMonth(d.getMonth());
                          newStart.setDate(d.getDate());
                          setStart(newStart);
                        }
                      }}
                    />
                  </View>
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Heure:</Text>
                    <DateTimePicker
                      value={start}
                      mode="time"
                      is24Hour
                      display="spinner"
                      onChange={(e: any, d?: Date) => {
                        if (d) {
                          const newStart = new Date(start);
                          newStart.setHours(d.getHours());
                          newStart.setMinutes(d.getMinutes());
                          setStart(newStart);
                        }
                      }}
                    />
                  </View>
                </>
              ) : (
                <View style={styles.dateTimeButtons}>
                  <TouchableOpacity
                    style={[styles.button, styles.halfButton]}
                    onPress={() => setPickerTarget('start-date')}
                  >
                    <Text style={styles.buttonText}>📅 {formatDate(start)}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.halfButton]}
                    onPress={() => setPickerTarget('start-time')}
                  >
                    <Text style={styles.buttonText}>🕐 {formatTime(start)}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* END DATE & TIME (if session not ongoing) */}
            {end && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Fin</Text>
                
                {Platform.OS === 'ios' ? (
                  <>
                    <View style={styles.pickerContainer}>
                      <Text style={styles.pickerLabel}>Date:</Text>
                      <DateTimePicker
                        value={end}
                        mode="date"
                        display="spinner"
                        onChange={(e: any, d?: Date) => {
                          if (d) {
                            const newEnd = new Date(end);
                            newEnd.setFullYear(d.getFullYear());
                            newEnd.setMonth(d.getMonth());
                            newEnd.setDate(d.getDate());
                            setEnd(newEnd);
                          }
                        }}
                      />
                    </View>
                    <View style={styles.pickerContainer}>
                      <Text style={styles.pickerLabel}>Heure:</Text>
                      <DateTimePicker
                        value={end}
                        mode="time"
                        is24Hour
                        display="spinner"
                        onChange={(e: any, d?: Date) => {
                          if (d) {
                            const newEnd = new Date(end);
                            newEnd.setHours(d.getHours());
                            newEnd.setMinutes(d.getMinutes());
                            setEnd(newEnd);
                          }
                        }}
                      />
                    </View>
                  </>
                ) : (
                  <View style={styles.dateTimeButtons}>
                    <TouchableOpacity
                      style={[styles.button, styles.halfButton]}
                      onPress={() => setPickerTarget('end-date')}
                    >
                      <Text style={styles.buttonText}>📅 {formatDate(end)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.halfButton]}
                      onPress={() => setPickerTarget('end-time')}
                    >
                      <Text style={styles.buttonText}>🕐 {formatTime(end)}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* Android picker modal overlay */}
            {Platform.OS === 'android' && pickerTarget && DateTimePicker && (
              <DateTimePicker
                value={
                  pickerTarget.startsWith('start')
                    ? start
                    : end ?? start
                }
                mode={
                  pickerTarget.endsWith('-date')
                    ? 'date'
                    : 'time'
                }
                is24Hour
                display="default"
                onChange={handleDateTimeChange}
              />
            )}

            {/* NOTE */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Note</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Ex: Réveil difficile, pleurs…"
                maxLength={255}
                multiline
                style={styles.textInput}
                placeholderTextColor="#999"
              />
            </View>

            {/* CURRENT VALUES DISPLAY */}
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>Résumé:</Text>
              <Text style={styles.summaryText}>
                Début: {formatDateTime(start)}
              </Text>
              {end && (
                <Text style={styles.summaryText}>
                  Fin: {formatDateTime(end)}
                </Text>
              )}
            </View>
          </ScrollView>

          {/* ACTION BUTTONS */}
          <View style={styles.actions}>
            <View style={styles.buttonGroup}>
              <Button title="Annuler" onPress={onClose} color="#999" />
            </View>
            <View style={styles.buttonGroup}>
              <Button
                title="Enregistrer"
                onPress={handleSave}
                color="#9C6FDE"
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modal: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingBottom: 16,
    maxHeight: '90%',
    width: '100%',
  },
  scrollView: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  dateTimeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F9F9F9',
  },
  halfButton: {
    flex: 1,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: 'top',
    color: '#333',
  },
  summary: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 12,
    color: '#333',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    gap: 12,
  },
  buttonGroup: {
    flex: 1,
  },
});

export default EditSleepSessionModal;
