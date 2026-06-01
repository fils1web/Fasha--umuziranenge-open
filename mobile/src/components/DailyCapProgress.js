import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Progress from 'react-native-progress';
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
      <Progress.Bar
        progress={progress}
        width={null}
        height={10}
        borderRadius={5}
        color={isLow ? '#E74C3C' : isWarning ? '#F39C12' : '#27AE60'}
        unfilledColor="#E8E8E8"
        borderWidth={0}
      />
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {Math.round(used / 60000)} / {Math.round(total / 60000)} {i18n.t('common.minutes')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginVertical: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  remaining: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  warning: {
    color: '#F39C12',
  },
  low: {
    color: '#E74C3C',
  },
  footer: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  footerText: {
    fontSize: 11,
    color: '#999',
  },
});
