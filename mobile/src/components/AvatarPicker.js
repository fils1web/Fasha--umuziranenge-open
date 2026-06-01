import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Circle, Polygon } from 'react-native-svg';
import { COLORS } from '../utils/theme';

const AVATARS = [
  { id: 'lion', emoji: '🦁', labelEn: 'Lion', labelKin: 'Intare' },
  { id: 'giraffe', emoji: '🦒', labelEn: 'Giraffe', labelKin: 'Twiga' },
  { id: 'elephant', emoji: '🐘', labelEn: 'Elephant', labelKin: 'Inzovu' },
  { id: 'monkey', emoji: '🐒', labelEn: 'Monkey', labelKin: 'Inguge' },
  { id: 'zebra', emoji: '🦓', labelEn: 'Zebra', labelKin: 'Ifarashi' },
  { id: 'hippo', emoji: '🦛', labelEn: 'Hippo', labelKin: 'Imvubu' },
  { id: 'rhino', emoji: '🦏', labelEn: 'Rhino', labelKin: 'Inkima' },
  { id: 'gazelle', emoji: '🦌', labelEn: 'Gazelle', labelKin: 'Inyemera' },
  { id: 'snake', emoji: '🐍', labelEn: 'Snake', labelKin: 'Inzoka' },
  { id: 'turtle', emoji: '🐢', labelEn: 'Turtle', labelKin: 'Ingona' },
  { id: 'bird', emoji: '🐦', labelEn: 'Bird', labelKin: 'Inyoni' },
  { id: 'fish', emoji: '🐟', labelEn: 'Fish', labelKin: 'Ifi' },
];

export function AvatarPicker({ selected, onSelect, language }) {
  const isKin = language === 'kin';

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {AVATARS.map(avatar => (
        <TouchableOpacity
          key={avatar.id}
          style={[
            styles.avatarButton,
            selected === avatar.id && styles.selected,
          ]}
          onPress={() => onSelect(avatar.id)}
          accessibilityLabel={isKin ? avatar.labelKin : avatar.labelEn}
          accessibilityRole="button">
          <Svg width="72" height="72" viewBox="0 0 72 72" style={styles.frameSvg}>
            <Circle cx="36" cy="36" r="34" fill={selected === avatar.id ? COLORS.imigongoRedLight : COLORS.imigongoGrayBg} />
            <Circle cx="36" cy="36" r="34" fill="none" stroke={selected === avatar.id ? COLORS.imigongoGold : COLORS.imigongoGrayLight} strokeWidth="2.5" />
            {selected === avatar.id && (
              <>
                <Circle cx="36" cy="36" r="34" fill="none" stroke={COLORS.imigongoGold} strokeWidth="1.5" strokeDasharray="6,4" opacity="0.6" />
                <Circle cx="36" cy="36" r="30" fill="none" stroke={COLORS.imigongoGold} strokeWidth="1" opacity="0.3" />
                <Polygon points="36,12 40,22 50,22 42,30 45,40 36,34 27,40 30,30 22,22 32,22" fill={COLORS.imigongoGold} opacity="0.15" />
              </>
            )}
          </Svg>
          <View style={[styles.emojiOverlay, selected === avatar.id && styles.selectedEmojiOverlay]}>
            <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
          </View>
          <Text style={[styles.avatarLabel, selected === avatar.id && styles.selectedLabel]}>
            {isKin ? avatar.labelKin : avatar.labelEn}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 0,
    paddingVertical: 8,
  },
  avatarButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 76,
    height: 100,
    marginHorizontal: 6,
    padding: 4,
  },
  frameSvg: {
    position: 'absolute',
    top: 0,
  },
  emojiOverlay: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  selectedEmojiOverlay: {
    backgroundColor: 'rgba(180, 40, 30, 0.08)',
  },
  selected: {},
  avatarEmoji: {
    fontSize: 30,
  },
  avatarLabel: {
    fontSize: 10,
    color: COLORS.imigongoEarth,
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  selectedLabel: {
    color: COLORS.imigongoGold,
    fontWeight: '700',
  },
});
