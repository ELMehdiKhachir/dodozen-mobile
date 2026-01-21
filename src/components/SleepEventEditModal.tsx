
import { useState } from 'react';
import { Platform } from 'react-native';

const [showPicker, setShowPicker] = useState(false);
const [tempDate, setTempDate] = useState<Date>(new Date());

const onChange = (event: any, selectedDate?: Date) => {
  // 🔴 ANDROID : toujours fermer le picker
  if (Platform.OS === 'android') {
    setShowPicker(false);
  }

  // ❌ Cancel
  if (event.type === 'dismissed') {
    return;
  }

  // ✅ OK
  if (event.type === 'set' && selectedDate) {
    setTempDate(selectedDate);
  }
};
