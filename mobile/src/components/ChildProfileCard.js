import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Polygon, Line } from 'react-native-svg';
import { useAgeTier } from '../hooks/useAgeTier';
import { COLORS, AGE_TIER_COLORS } from '../utils/theme';
import { ImigongoCard } from './ImigongoPatterns';
import i18n from '../locales/i18n';

const AVATAR_MAP = {
  lion: '🦁', giraffe: '🦒', elephant: '🐘', monkey: '🐒',
  zebra: '🦓', hippo: '🦛', rhino: '🦏', gazelle: '🦌',
  snake: '🐍', turtle: '🐢', bird: '🐦', fish: '🐟',
};

export function ChildProfileCard({ child, onPress, compact }) {
  const { tier, age, features } = useAgeTier(child.birthDate);
  const tierColors = AGE_TIER_COLORS[tier] || AGE_TIER_COLORS.EARLY_CHILDHOOD;
  const avatarEmoji = AVATAR_MAP[child.avatar] || '🐱';

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress} activeOpacity={0.7}>
        <Svg width="100%" height={4} viewBox="0 0 300 4" style={styles.compactBorderTop}>
          <Line x1="0" y1="2" x2="300" y2="2" stroke={tierColors.border} strokeWidth="1" opacity="0.3" />
          <Polygon points="10,0 14,4 18,0" fill={COLORS.imigongoRed} opacity="0.5" />
          <Polygon points="50,4 54,0 58,4" fill={COLORS.imigongoGold} opacity="0.4" />
          <Polygon points="90,0 94,4 98,0" fill={COLORS.imigongoRed} opacity="0.5" />
          <Polygon points="130,4 134,0 138,4" fill={COLORS.imigongoGold} opacity="0.4" />
          <Polygon points="250,0 254,4 258,0" fill={COLORS.imigongoRed} opacity="0.5" />
          <Polygon points="280,4 284,0 288,4" fill={COLORS.imigongoGold} opacity="0.4" />
        </Svg>
        <Text style={styles.compactAvatar}>{avatarEmoji}</Text>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName}>{child.nickname}</Text>
          <Text style={[styles.compactAge, { color: tierColors.border }]}>{age} {i18n.t('parent.childAge')}</Text>
        </View>
        {child.streak > 0 && (
          <View style={[styles.streakBadge, { backgroundColor: COLORS.imigongoGoldLight }]}>
            <Text style={styles.streakText}>🔥 {child.streak}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <ImigongoCard style={styles.cardWrapper}>
        <View style={styles.container}>
          <View style={[styles.avatarContainer, { backgroundColor: tierColors.background, borderColor: tierColors.border }]}>
            <Text style={styles.avatar}>{avatarEmoji}</Text>
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: COLORS.imigongoEarth }]}>{child.nickname}</Text>
            <Text style={[styles.detail, { color: COLORS.imigongoGold }]}>{age} {i18n.t('parent.childAge')} · {tier}</Text>
            {features.showXp && (
              <Text style={[styles.xp, { color: tierColors.border }]}>{child.xp || 0} XP</Text>
            )}
          </View>
          {child.streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: COLORS.imigongoGoldLight }]}>
              <Text style={styles.streakText}>🔥 {child.streak} {i18n.t('parent.streak')}</Text>
            </View>
          )}
        </View>
      </ImigongoCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginVertical: 6,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.imigongoCream,
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.imigongoGrayLight,
    overflow: 'hidden',
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  compactBorderTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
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
  },
  compactName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
  },
  detail: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  compactAge: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  xp: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  streakBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: {
    fontSize: 12,
    color: COLORS.imigongoBrown,
    fontWeight: '600',
  },
});
