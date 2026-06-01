import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import i18n from '../locales/i18n';

export function ContentLock({ creditsRequired, reason }) {
  return (
    <View style={styles.container}>
      <Text style={styles.lockIcon}>🔒</Text>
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
    backgroundColor: '#F9F9F9',
    borderRadius: 16,
    marginVertical: 8,
  },
  lockIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  reason: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});
