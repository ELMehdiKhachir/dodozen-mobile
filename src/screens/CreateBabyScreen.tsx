import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Platform, TouchableOpacity, ScrollView, Alert, SafeAreaView } from 'react-native';
import { createBaby } from '../api/babies.api';

let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

interface Props {
  navigation: any;
}

const AVATAR_EMOJIS = ['👶', '👼', '🍼', '🐣', '🌟', '💫', '🎀', '🧸'];

const CreateBabyScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState('👶');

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
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.backgroundTop} />
        <View style={styles.backgroundBottom} />

        <View style={styles.hero}>
        <Text style={styles.heroTitle}>Ajouter un bébé</Text>
        <Text style={styles.heroSubtitle}>Créons le profil de votre enfant</Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Sélectionne un avatar</Text>
          <View style={styles.avatarGrid}>
            {AVATAR_EMOJIS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.avatarButton,
                  selectedAvatar === emoji && styles.avatarButtonSelected,
                ]}
                onPress={() => setSelectedAvatar(emoji)}
                disabled={loading}
              >
                <Text style={styles.avatarEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Nom du bébé</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>✏️</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex: Emma, Léo, Marie..."
              placeholderTextColor="rgba(0,0,0,0.35)"
              editable={!loading}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Date de naissance</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => !loading && setShowDatePicker(true)}
            disabled={loading}
          >
            <Text style={styles.dateIcon}>📅</Text>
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

        {name && (
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Aperçu</Text>
            <View style={styles.previewContent}>
              <View style={styles.previewAvatar}>
                <Text style={styles.previewAvatarEmoji}>{selectedAvatar}</Text>
              </View>
              <View style={styles.previewInfo}>
                <Text style={styles.previewName}>{name}</Text>
                <Text style={styles.previewAge}>{getAge()}</Text>
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.submitButton,
            (!name.trim() || loading) && styles.submitButtonDisabled,
          ]}
          onPress={onSubmit}
          disabled={!name.trim() || loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Création...' : 'Créer le profil'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Annuler</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tipsSection}>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            💡 Une date de naissance précise permet de mieux suivre l'évolution du sommeil selon l'âge.
          </Text>
        </View>
      </View>

      <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FF',
  },
  backgroundTop: {
    position: 'absolute',
    top: -100,
    right: -60,
    width: 220,
    height: 220,
    backgroundColor: '#DCE9FF',
    borderRadius: 160,
    opacity: 0.7,
  },
  backgroundBottom: {
    position: 'absolute',
    bottom: -80,
    left: -50,
    width: 200,
    height: 200,
    backgroundColor: '#E8F4FF',
    borderRadius: 140,
    opacity: 0.8,
  },
  hero: {
    marginTop: 26,
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#52607A',
    marginTop: 4,
  },
  formCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 10,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarButton: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarButtonSelected: {
    borderColor: '#7CB7FF',
    backgroundColor: 'rgba(124,183,255,0.15)',
    shadowColor: '#7CB7FF',
    shadowOpacity: 0.3,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  inputIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  dateIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  dateButtonText: {
    fontSize: 15,
    color: '#1E293B',
    flex: 1,
  },
  previewCard: {
    backgroundColor: 'rgba(124,183,255,0.1)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(124,183,255,0.3)',
  },
  previewLabel: {
    fontSize: 11,
    color: '#1E6AF2',
    marginBottom: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(124,183,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  previewAvatarEmoji: {
    fontSize: 24,
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  previewAge: {
    fontSize: 13,
    color: '#52607A',
  },
  submitButton: {
    backgroundColor: '#7CB7FF',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7CB7FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 10,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  cancelButtonText: {
    color: '#5F6B7A',
    fontSize: 16,
    fontWeight: '600',
  },
  tipsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  tipCard: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 20,
  },
  spacer: {
    height: 20,
  },
});

export default CreateBabyScreen;
