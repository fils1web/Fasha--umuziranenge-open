import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAgeTier } from '../hooks/useAgeTier';
import i18n from '../locales/i18n';

const AVATAR_MAP = {
  lion: '🦁', giraffe: '🦒', elephant: '🐘', monkey: '🐒',
  zebra: '🦓', hippo: '🦛', rhino: '🦏', gazelle: '🦌',
  snake: '🐍', turtle: '🐢', bird: '🐦', fish: '🐟',
};

export function ChildProfileCard({ child, onPress, compact }) {
  const { tier, age, features } = useAgeTier(child.birthDate);
  const avatarEmoji = AVATAR_MAP[child.avatar] || '🐱';

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress} activeOpacity={0.7}>
        <Text style={styles.compactAvatar}>{avatarEmoji}</Text>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName}>{child.nickname}</Text>
          <Text style={styles.compactAge}>{age} {i18n.t('parent.childAge')}</Text>
        </View>
        {child.streak > 0 && (
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {child.streak}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatar}>{avatarEmoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{child.nickname}</Text>
        <Text style={styles.detail}>{age} {i18n.t('parent.childAge')} · {tier}</Text>
        {features.showXp && (
          <Text style={styles.xp}>{child.xp || 0} XP</Text>
        )}
      </View>
      {child.streak > 0 && (
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 {child.streak} {i18n.t('parent.streak')}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F5F0EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatar: {
    fontSize: 28,
  },
  compactAvatar: {
    fontSize: 24,
    marginRight: 10,
  },
  info: {
    flex: 1,
  },
  compactInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  compactName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  detail: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  compactAge: {
    fontSize: 12,
    color: '#888',
    marginTop: 1,
  },
  xp: {
    fontSize: 12,
    color: '#E85D3A',
    fontWeight: '600',
    marginTop: 2,
  },
  streakBadge: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: {
    fontSize: 12,
    color: '#E67E22',
    fontWeight: '600',
  },
});
