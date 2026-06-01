import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';
import { COLORS } from '../utils/theme';
import i18n from '../locales/i18n';

export function ContentLock({ creditsRequired, reason }) {
  return (
    <View style={styles.container}>
      <Svg width="64" height="72" viewBox="0 0 64 72">
        <Rect x="12" y="32" width="40" height="34" rx="6" fill={COLORS.imigongoRed} />
        <Rect x="12" y="32" width="40" height="34" rx="6" fill="none" stroke={COLORS.imigongoGold} strokeWidth="2" />
        <Line x1="32" y1="44" x2="32" y2="56" stroke={COLORS.imigongoGold} strokeWidth="2.5" />
        <Line x1="26" y1="50" x2="38" y2="50" stroke={COLORS.imigongoGold} strokeWidth="2" />
        <Line x1="8" y1="32" x2="56" y2="32" stroke={COLORS.imigongoGold} strokeWidth="1.5" opacity="0.5" />
        <Polygon points="32,14 36,22 44,22 38,28 40,36 32,30 24,36 26,28 20,22 28,22" fill={COLORS.imigongoGold} opacity="0.25" />
        <Circle cx="32" cy="26" r="10" fill="none" stroke={COLORS.imigongoGold} strokeWidth="2.5" />
        <Circle cx="32" cy="26" r="10" fill={COLORS.imigongoWhite} opacity="0.15" />
        <Circle cx="32" cy="26" r="4" fill={COLORS.imigongoGold} opacity="0.4" />
      </Svg>
      <Text style={styles.title}>{i18n.t('child.locked')}</Text>
      {reason ? (
        <Text style={styles.reason}>{reason}</Text>
      ) : (
        <Text style={styles.reason}>
          {i18n.t('child.unlockWith')}: {creditsRequired || 0} {i18n.t('child.credits')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.imigongoGrayBg,
    borderRadius: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.imigongoRedLight,
    borderStyle: 'dashed',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.imigongoRed,
    marginTop: 12,
    marginBottom: 8,
  },
  reason: {
    fontSize: 14,
    color: COLORS.imigongoEarth,
    textAlign: 'center',
    lineHeight: 20,
  },
});
