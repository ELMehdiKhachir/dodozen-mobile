import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Platform, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { createBaby } from '../api/babies.api';

let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

interface Props {
  navigation: any;
}

const CreateBabyScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
  };

  const onSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le nom du bébé');
      return;
    }

    try {
      setLoading(true);
      await createBaby({ name: name.trim(), birthDate: birthDate.toISOString() });
      Alert.alert('Succès', `${name} a été créé avec succès!`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de créer le bébé. Veuillez réessayer.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getAge = () => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 0) return 'Pas encore né';
    if (age === 0) {
      const days = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
      return `${days} jour${days > 1 ? 's' : ''}`;
    }
    return `${age} an${age > 1 ? 's' : ''}`;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👶 Ajouter un bébé</Text>
        <Text style={styles.headerSubtitle}>Créons le profil de votre enfant</Text>
      </View>

      {/* Form Card */}
      <View style={styles.formCard}>
        {/* Name Field */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>📝 Nom du bébé</Text>
          <TextInput
            style={[styles.input, name && styles.inputFilled]}
            value={name}
            onChangeText={setName}
            placeholder="Ex: Emma, Léo, Marie..."
            placeholderTextColor="#CCCCCC"
            editable={!loading}
          />
        </View>

        {/* Birth Date Field */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>📅 Date de naissance</Text>
          <TouchableOpacity
            style={[styles.dateButton, !loading && styles.dateButtonActive]}
            onPress={() => !loading && setShowDatePicker(true)}
            disabled={loading}
          >
            <Text style={styles.dateButtonText}>{formatDate(birthDate)}</Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={birthDate}
            mode="date"
            display="default"
            onChange={onChangeDate}
            maximumDate={new Date()}
          />
        )}

        {/* Preview Card */}
        {name && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>👀 Aperçu</Text>
            <View style={styles.previewContent}>
              <Text style={styles.previewName}>{name}</Text>
              <Text style={styles.previewAge}>{getAge()}</Text>
            </View>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!name.trim() || loading) && styles.submitButtonDisabled,
          ]}
          onPress={onSubmit}
          disabled={!name.trim() || loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? '⏳ Création en cours...' : '✨ Créer le profil'}
          </Text>
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Annuler</Text>
        </TouchableOpacity>
      </View>

      {/* Tips Section */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>💡 Conseil</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            Une date de naissance précise vous permet de mieux suivre l'évolution du sommeil de votre bébé selon son âge.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666666',
  },
  formCard: {
    margin: 20,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1A1A1A',
    backgroundColor: '#FAFAFA',
  },
  inputFilled: {
    borderColor: '#4CAF50',
    backgroundColor: '#F1F8F5',
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
    opacity: 0.6,
  },
  dateButtonActive: {
    opacity: 1,
  },
  dateButtonText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  previewCard: {
    backgroundColor: '#F1F8F5',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  previewTitle: {
    fontSize: 12,
    color: '#4CAF50',
    marginBottom: 8,
    fontWeight: '600',
  },
  previewContent: {
    alignItems: 'center',
  },
  previewName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  previewAge: {
    fontSize: 14,
    color: '#666666',
  },
  submitButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '600',
  },
  tipsSection: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  tipCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipText: {
    fontSize: 13,
    color: '#E65100',
    lineHeight: 20,
  },
});

export default CreateBabyScreen;
