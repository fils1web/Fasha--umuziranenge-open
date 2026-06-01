import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Progress from 'react-native-progress';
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
    <View style={[styles.container, isComplete && styles.complete]}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.info}>
        <Text style={styles.title}>
          {activity?.title || i18n.t('rewards.activitiesToRewards')}
        </Text>
        <Text style={styles.reward}>
          → {activity?.reward || i18n.t('rewards.currentBalance')}
        </Text>
        <View style={styles.progressRow}>
          <Progress.Bar
            progress={Math.min(1, current / target)}
            width={null}
            height={6}
            color={isComplete ? '#27AE60' : '#E85D3A'}
            unfilledColor="#E8E8E8"
            borderWidth={0}
            style={styles.progressBar}
          />
          <Text style={styles.progressText}>
            {current}/{target}
          </Text>
        </View>
      </View>
    </View>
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
    color: '#2D2D2D',
    marginBottom: 12,
  },
  container: {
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
  complete: {
    backgroundColor: '#E8F5E9',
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
    color: '#2D2D2D',
  },
  reward: {
    fontSize: 12,
    color: '#E85D3A',
    fontWeight: '600',
    marginTop: 2,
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
    color: '#888',
    minWidth: 30,
    textAlign: 'right',
  },
});
