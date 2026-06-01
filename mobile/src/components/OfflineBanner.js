import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { COLORS } from '../utils/theme';
import i18n from '../locales/i18n';

export function OfflineBanner({ isOffline }) {
  if (!isOffline) return null;

  return (
    <View style={styles.container}>
      <Svg width="28" height="28" viewBox="0 0 28 28">
        <Circle cx="14" cy="14" r="12" fill="none" stroke={COLORS.imigongoGold} strokeWidth="1.5" opacity="0.6" />
        <Circle cx="14" cy="14" r="7" fill="none" stroke={COLORS.imigongoGold} strokeWidth="1" opacity="0.4" />
        <Line x1="3" y1="3" x2="25" y2="25" stroke={COLORS.imigongoGold} strokeWidth="2" />
        <Line x1="14" y1="19" x2="14" y2="22" stroke={COLORS.imigongoGold} strokeWidth="1.5" />
        <Circle cx="14" cy="14" r="1.5" fill={COLORS.imigongoGold} />
      </Svg>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{i18n.t('common.offline')}</Text>
        <Text style={styles.subtitle}>
          {i18n.t('errors.network')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.imigongoEarth,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.imigongoGold,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.imigongoGold,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.imigongoGoldLight,
    marginTop: 2,
  },
});
