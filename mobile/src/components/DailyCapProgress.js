import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';
import { COLORS } from '../utils/theme';
import { ImigongoDivider } from './ImigongoPatterns';
import i18n from '../locales/i18n';
import { formatTimeRemaining } from '../utils/formatTime';

export function DailyCapProgress({ used, total, showLabel }) {
  const remaining = Math.max(0, total - used);
  const progress = total > 0 ? Math.min(1, used / total) : 0;
  const isLow = remaining < 10 * 60 * 1000;
  const isWarning = remaining < 30 * 60 * 1000;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>
          {showLabel !== false ? i18n.t('child.dailyCap') : ''}
        </Text>
        <Text style={[styles.remaining, isLow && styles.low, isWarning && !isLow && styles.warning]}>
          {formatTimeRemaining(remaining)}
        </Text>
      </View>
      <View style={styles.barWrapper}>
        <View style={styles.barBackground}>
          <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
          <Svg width="24" height="24" viewBox="0 0 24 24" style={[styles.diamond, { left: `${Math.round(progress * 100)}%` }]}>
            <Polygon points="12,2 18,12 12,22 6,12" fill={COLORS.imigongoGold} />
            <Polygon points="12,5 16,12 12,19 8,12" fill={COLORS.imigongoGoldLight} opacity="0.6" />
            <Circle cx="12" cy="12" r="2.5" fill={COLORS.imigongoWhite} />
          </Svg>
        </View>
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {Math.round(used / 60000)} / {Math.round(total / 60000)} {i18n.t('common.minutes')}
        </Text>
      </View>
      <ImigongoDivider color={COLORS.imigongoRed} thickness={1} style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: COLORS.imigongoCream,
    borderRadius: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.imigongoGrayLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
  },
  remaining: {
    fontSize: 13,
    color: COLORS.imigongoEarth,
    fontWeight: '500',
  },
  warning: {
    color: COLORS.warning,
  },
  low: {
    color: COLORS.error,
  },
  barWrapper: {
    height: 12,
    justifyContent: 'center',
    marginBottom: 6,
  },
  barBackground: {
    height: 10,
    backgroundColor: COLORS.imigongoBlack,
    borderRadius: 5,
    overflow: 'visible',
    position: 'relative',
  },
  barFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: COLORS.imigongoRed,
    borderRadius: 5,
  },
  diamond: {
    position: 'absolute',
    top: -7,
    marginLeft: -12,
  },
  footer: {
    alignItems: 'flex-end',
    marginTop: 2,
  },
  footerText: {
    fontSize: 11,
    color: COLORS.imigongoEarth,
  },
  divider: {
    marginTop: 8,
  },
});
