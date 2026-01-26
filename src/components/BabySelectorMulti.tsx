import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  ScrollView,
} from 'react-native';
import { Baby } from '../api/babies.api';

type Props = {
  babies: Baby[];
  selectedIds: number[];
  onToggle: (babyId: number) => void;
};

const BabySelectorMulti: React.FC<Props> = ({ babies, selectedIds, onToggle }) => {
  if (!babies.length) {
    return <Text style={styles.emptyText}>No babies available</Text>;
  }

  // Web version with checkboxes
  if (Platform.OS === 'web') {
    return (
      <View>
        {babies.map(baby => (
          <View key={baby.id} style={styles.webItem}>
            <input
              type="checkbox"
              checked={selectedIds.includes(baby.id)}
              onChange={() => onToggle(baby.id)}
              style={{ marginRight: 12 }}
            />
            <Text style={styles.babyLabel}>{baby.name}</Text>
          </View>
        ))}
      </View>
    );
  }

  // Mobile version with toggleable buttons
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {babies.map(baby => (
        <TouchableOpacity
          key={baby.id}
          style={[
            styles.babyButton,
            selectedIds.includes(baby.id) && styles.babyButtonSelected,
          ]}
          onPress={() => onToggle(baby.id)}
        >
          <Text
            style={[
              styles.babyButtonText,
              selectedIds.includes(baby.id) && styles.babyButtonTextSelected,
            ]}
          >
            👶 {baby.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  webItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginBottom: 8,
  },
  babyLabel: {
    fontSize: 14,
    color: '#333',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    paddingVertical: 12,
  },
  babyButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  babyButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  babyButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  babyButtonTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
});

export default BabySelectorMulti;
