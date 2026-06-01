import React from 'react';
import { View, TouchableOpacity, Image, Text, StyleSheet, ScrollView } from 'react-native';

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
          <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
          <Text style={styles.avatarLabel}>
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
    width: 72,
    height: 88,
    marginHorizontal: 6,
    borderRadius: 16,
    backgroundColor: '#F5F0EB',
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 4,
  },
  selected: {
    borderColor: '#E85D3A',
    backgroundColor: '#FFF0EB',
  },
  avatarEmoji: {
    fontSize: 32,
  },
  avatarLabel: {
    fontSize: 10,
    color: '#4A4A4A',
    marginTop: 4,
    textAlign: 'center',
  },
});
