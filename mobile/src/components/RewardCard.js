import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Progress from 'react-native-progress';
import { COLORS } from '../utils/theme';
import { ImigongoCard } from './ImigongoPatterns';
import i18n from '../locales/i18n';

const ACTIVITY_TYPES = [
  {
    id: 'learn_30min',
    icon: '📚',
    labelKey: 'rewards.learnMinutes',
    requirement: '30 min',
    reward: '5 min social',
  },
  {
    id: 'lesson_complete',
    icon: '✅',
    labelKey: 'rewards.lessonsCompleted',
    requirement: '1 lesson',
    reward: '15 min entertainment',
  },
  {
    id: 'streak_3',
    icon: '🔥',
    labelKey: 'rewards.streakInfo',
    requirement: '3 day streak',
    reward: '10 bonus credits',
  },
  {
    id: 'checkin_5',
    icon: '💚',
    labelKey: 'rewards.weekendBonus',
    requirement: '5 check-ins',
    reward: '20 bonus credits',
  },
];

export function RewardCard({ activity, progress }) {
  const icon = activity?.icon || '⭐';
  const current = progress?.current || 0;
  const target = progress?.target || 1;
  const isComplete = current >= target;

  return (
    <ImigongoCard style={[styles.cardWrapper, isComplete && styles.complete]}>
      <View style={styles.container}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.info}>
          <Text style={styles.title}>
            {activity?.title || i18n.t('rewards.activitiesToRewards')}
          </Text>
          <Text style={[styles.reward, isComplete && styles.completeReward]}>
            → {activity?.reward || i18n.t('rewards.currentBalance')}
          </Text>
          <View style={styles.progressRow}>
            <Progress.Bar
              progress={Math.min(1, current / target)}
              width={null}
              height={6}
              color={isComplete ? COLORS.success : COLORS.imigongoRed}
              unfilledColor={COLORS.imigongoGrayLight}
              borderWidth={0}
              style={styles.progressBar}
            />
            <Text style={styles.progressText}>
              {current}/{target}
            </Text>
          </View>
        </View>
      </View>
    </ImigongoCard>
  );
}

export function RewardList() {
  return (
    <View style={styles.listContainer}>
      <Text style={styles.listTitle}>{i18n.t('rewards.activitiesToRewards')}</Text>
      {ACTIVITY_TYPES.map(activity => (
        <RewardCard
          key={activity.id}
          activity={activity}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    marginTop: 16,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
    marginBottom: 12,
  },
  cardWrapper: {
    marginVertical: 4,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  complete: {
    opacity: 0.85,
  },
  icon: {
    fontSize: 28,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.imigongoEarth,
  },
  reward: {
    fontSize: 12,
    color: COLORS.imigongoRed,
    fontWeight: '600',
    marginTop: 2,
  },
  completeReward: {
    color: COLORS.success,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  progressBar: {
    flex: 1,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.imigongoGray,
    minWidth: 30,
    textAlign: 'right',
  },
});
