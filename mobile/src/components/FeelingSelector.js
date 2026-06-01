import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';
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
              <Text style={[styles.label, selected === feeling.id && styles.selectedLabel]}>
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
    color: COLORS.imigongoEarth,
    textAlign: 'center',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  feelingButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.imigongoGrayBg,
    borderWidth: 2,
    borderColor: COLORS.imigongoRed,
  },
  selected: {
    borderColor: COLORS.imigongoRed,
    backgroundColor: COLORS.imigongoGoldLight,
    borderWidth: 2.5,
  },
  emoji: {
    fontSize: 28,
  },
  label: {
    fontSize: 10,
    color: COLORS.imigongoEarth,
    marginTop: 2,
    fontWeight: '500',
  },
  selectedLabel: {
    color: COLORS.imigongoRed,
    fontWeight: '700',
  },
});
