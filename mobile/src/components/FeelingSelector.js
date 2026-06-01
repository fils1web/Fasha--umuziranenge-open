import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FEELING_ICONS } from '../utils/constants';
import i18n from '../locales/i18n';

export function FeelingSelector({ onSelect, selected, ageTier, language }) {
  const isKin = language === 'kin';
  const showLabels = ageTier !== 'EARLY_CHILDHOOD';

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{i18n.t('emotional.howAreYou')}</Text>
      <View style={styles.grid}>
        {FEELING_ICONS.map(feeling => (
          <TouchableOpacity
            key={feeling.id}
            style={[
              styles.feelingButton,
              selected === feeling.id && styles.selected,
            ]}
            onPress={() => onSelect(feeling.id)}
            accessibilityLabel={isKin ? feeling.labelKin : feeling.labelEn}
            accessibilityRole="button">
            <Text style={styles.emoji}>{feeling.emoji}</Text>
            {showLabels && (
              <Text style={styles.label}>
                {isKin ? feeling.labelKin : feeling.labelEn}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  prompt: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  feelingButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F5F0EB',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#E85D3A',
    backgroundColor: '#FFF0EB',
  },
  emoji: {
    fontSize: 28,
  },
  label: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});
