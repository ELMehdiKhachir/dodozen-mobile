import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSleepData } from '../hooks/useSleepData';
import BabySelector from '../components/BabySelector';
import SleepAdvancedStatsCard from '../components/SleepAdvancedStatsCard';

const SleepStatsScreen: React.FC = () => {
  const {
    babies,
    selectedBabyId,
    setSelectedBabyId,
    advancedStats,
  } = useSleepData();

  return (
    <View style={styles.container}>
      <BabySelector
        babies={babies}
        selectedBabyId={selectedBabyId}
        onSelect={setSelectedBabyId}
      />

      <SleepAdvancedStatsCard advancedStats={advancedStats} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default SleepStatsScreen;