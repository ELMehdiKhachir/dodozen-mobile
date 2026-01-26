import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

type Props = {
  navigation: any;
};

export default function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>DodoZen</Text>

      <View style={styles.button}>
        <Button
          title="Créer un bébé"
          onPress={() => navigation.navigate('CreateBaby')}
        />
      </View>

      <View style={styles.button}>
        <Button
          title="Voir les sleep events"
          onPress={() => navigation.navigate('SleepEvents')}
        />
      </View>

      <View style={styles.button}>
        <Button
          title="Comparer le sommeil"
          onPress={() => navigation.navigate('CompareSleep')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: 'bold',
  },
  button: {
    marginVertical: 8,
  },
});
