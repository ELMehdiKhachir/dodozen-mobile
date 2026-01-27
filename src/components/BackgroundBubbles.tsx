import React from 'react';
import { View, StyleSheet } from 'react-native';

const BackgroundBubbles: React.FC = () => {
  return (
    <>
      <View style={styles.bubbleTop} />
      <View style={styles.bubbleBottom} />
    </>
  );
};

const styles = StyleSheet.create({
  bubbleTop: {
    position: 'absolute',
    top: -100,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#DCE9FF',
    opacity: 0.4,
  },
  bubbleBottom: {
    position: 'absolute',
    bottom: 100,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#E8F4FF',
    opacity: 0.5,
  },
});

export default BackgroundBubbles;
