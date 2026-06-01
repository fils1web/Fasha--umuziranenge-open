import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Polygon, Line } from 'react-native-svg';
import { useAgeTier } from '../hooks/useAgeTier';
import { COLORS, AGE_TIER_COLORS } from '../utils/theme';

export function AgeAdaptiveWrapper({ birthDate, children, style }) {
  const { tier, isEarlyChildhood, isMiddleChildhood, features } = useAgeTier(birthDate);
  const tierColors = AGE_TIER_COLORS[tier] || AGE_TIER_COLORS.EARLY_CHILDHOOD;

  const containerStyle = [
    styles.container,
    { borderColor: tierColors.border, backgroundColor: tierColors.background },
    isEarlyChildhood && styles.earlyChildhood,
    isMiddleChildhood && styles.middleChildhood,
    features.textNav && styles.textNav,
    style,
  ];

  return (
    <View style={containerStyle}>
      <Svg width="100%" height={8} viewBox="0 0 300 8" style={styles.topBorder}>
        <Line x1="0" y1="4" x2="300" y2="4" stroke={tierColors.border} strokeWidth="1" opacity="0.3" />
        <Polygon points="20,0 25,8 30,0" fill={tierColors.accent} opacity="0.5" />
        <Polygon points="60,8 65,0 70,8" fill={tierColors.border} opacity="0.4" />
        <Polygon points="140,0 145,8 150,0" fill={tierColors.accent} opacity="0.5" />
        <Polygon points="180,8 185,0 190,8" fill={tierColors.border} opacity="0.4" />
        <Polygon points="260,0 265,8 270,0" fill={tierColors.accent} opacity="0.5" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    overflow: 'hidden',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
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
