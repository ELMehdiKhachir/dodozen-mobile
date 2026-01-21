import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { SleepDayStat } from '../utils/sleepStats';

const SCREEN_WIDTH = Dimensions.get('window').width;
const DAY_MINUTES = 24 * 60;

type Props = {
  day: SleepDayStat;
};

const SleepTimeline: React.FC<Props> = ({ day }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Timeline</Text>

      <View style={styles.line}>
        {day.sessions.map((session, index) => {
          const startMinutes =
            session.start.getHours() * 60 +
            session.start.getMinutes();

          const duration =
            session.durationMin ??
            Math.max(
              1,
              Math.floor(
                (Date.now() - session.start.getTime()) /
                  60000
              )
            );

          const left =
            (startMinutes / DAY_MINUTES) * SCREEN_WIDTH;

          const width =
            (duration / DAY_MINUTES) * SCREEN_WIDTH;

          return (
            <View
              key={index}
              style={[
                styles.block,
                {
                  left,
                  width,
                  backgroundColor: session.isOngoing
                    ? '#4A90E2'
                    : '#A0A0A0',
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  title: {
    fontWeight: '600',
    marginBottom: 6,
  },
  line: {
    height: 18,
    backgroundColor: '#e0e0e0',
    borderRadius: 9,
    position: 'relative',
    overflow: 'hidden',
  },
  block: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 9,
  },
});

export default SleepTimeline;
