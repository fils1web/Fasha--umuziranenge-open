import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAgeTier } from '../hooks/useAgeTier';

export function AgeAdaptiveWrapper({ birthDate, children, style }) {
  const { isEarlyChildhood, isMiddleChildhood, features } = useAgeTier(birthDate);

  const containerStyle = [
    styles.container,
    isEarlyChildhood && styles.earlyChildhood,
    isMiddleChildhood && styles.middleChildhood,
    features.textNav && styles.textNav,
    style,
  ];

  return (
    <View style={containerStyle}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  earlyChildhood: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  middleChildhood: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  textNav: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
