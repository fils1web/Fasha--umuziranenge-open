import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function SafetyEscalationNotice({ visible }) {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🛡️</Text>
      <View style={styles.textContainer}>
        <Text style={styles.title}>Umuntu ukwitaho aje kuganira nawe</Text>
        <Text style={styles.subtitle}>
          Someone who cares is joining the conversation
        </Text>
        <Text style={styles.note}>
          Ibyo uvuga bishobora kumenyekana n'ababyeyi bawe niba hari ikibazo cy'umutekano
        </Text>
        <Text style={styles.noteEn}>
          What you say may be shared with your parents if there is a safety concern
        </Text>
      </View>
    </View>
  );
}

export function AITransparencyNotice({ visible }) {
  if (!visible) return null;

  return (
    <View style={styles.aiContainer}>
      <Text style={styles.aiIcon}>🤖</Text>
      <View style={styles.textContainer}>
        <Text style={styles.aiTitle}>Ndi porogaramu ya AI / I am an AI program</Text>
        <Text style={styles.aiText}>
          Ntabwo ndi umuganga. Ntabwo nshobora gupima indwara.
        </Text>
        <Text style={styles.aiText}>
          I am not a doctor. I cannot diagnose medical conditions.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF3E0',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#E85D3A',
  },
  icon: {
    fontSize: 28,
    marginRight: 12,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D35400',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#E67E22',
    marginBottom: 8,
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 4,
  },
  noteEn: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 2,
  },
  aiContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E9',
    padding: 12,
    margin: 16,
    borderRadius: 12,
  },
  aiIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  aiTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#27AE60',
    marginBottom: 4,
  },
  aiText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
