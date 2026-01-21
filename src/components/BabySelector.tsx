import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Baby } from '../api/babies.api';

// Import conditionnel (mobile seulement)
let Picker: any = null;
if (Platform.OS !== 'web') {
  Picker = require('@react-native-picker/picker').Picker;
}

type Props = {
  babies: Baby[];
  selectedBabyId: number | null;
  onSelect: (babyId: number) => void;
};

const BabySelector: React.FC<Props> = ({
  babies,
  selectedBabyId,
  onSelect,
}) => {
  if (!babies.length) {
    return <Text>Aucun bébé</Text>;
  }

  // Un seul bébé → affichage simple
  if (babies.length === 1) {
    return (
      <View style={styles.single}>
        <Text style={styles.label}>👶 {babies[0].name}</Text>
      </View>
    );
  }

  // 🌐 WEB → select natif
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>Bébé</Text>
        <select
          value={selectedBabyId ?? ''}
          onChange={e => onSelect(Number(e.target.value))}
          style={{
            padding: 8,
            fontSize: 14,
          }}
        >
          {babies.map(baby => (
            <option key={baby.id} value={baby.id}>
              {baby.name}
            </option>
          ))}
        </select>
      </View>
    );
  }

  // 📱 MOBILE → Picker natif
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Bébé</Text>
      <Picker
        selectedValue={selectedBabyId}
        onValueChange={(value: number) => onSelect(value)}
      >
        {babies.map(baby => (
          <Picker.Item
            key={baby.id}
            label={baby.name}
            value={baby.id}
          />
        ))}
      </Picker>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  single: {
    marginBottom: 12,
  },
  label: {
    fontWeight: '600',
    marginBottom: 4,
  },
});

export default BabySelector;
