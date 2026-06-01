import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { useAgeTier } from '../hooks/useAgeTier';
import { useNetwork } from '../hooks/useNetwork';
import { useTimeRewards } from '../hooks/useTimeRewards';
import { DailyCapProgress } from '../components/DailyCapProgress';
import { OfflineBanner } from '../components/OfflineBanner';
import { getStreak } from '../services/progress';
import i18n from '../locales/i18n';

const QUICK_ACTIONS = [
  { key: 'learn', icon: '📚', screen: 'IshuriRyanjye', color: '#4CAF50' },
  { key: 'feel', icon: '💚', screen: 'NgiraInama', color: '#FF9800' },
  { key: 'play', icon: '🧠', screen: 'Nsobanurira', color: '#9C27B0' },
  { key: 'chat', icon: '💬', screen: 'SafeChat', color: '#2196F3' },
  { key: 'rewards', icon: '⭐', screen: 'RewardsScreen', color: '#FFC107' },
];

export default function ChildHome({ route, navigation }) {
  const { activeChild } = useContext(AuthContext);
  const child = route.params?.child || activeChild;
  const { tier, age, features, sessionMs, isVoiceLed, isIconFirst, showXp, showSearch } = useAgeTier(child?.birthDate);
  const { isConnected } = useNetwork();
  const { balance, capRemaining, totalCap, dailyUsage } = useTimeRewards();
  const [streak, setStreak] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStreak();
  }, [child]);

  async function loadStreak() {
    if (!child?.id) return;
    try {
      const data = await getStreak(child.id);
      setStreak(data?.streak || 0);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadStreak().then(() => setRefreshing(false));
  }

  const timeUsed = totalCap - capRemaining;
  const dailyProgress = totalCap > 0 ? timeUsed / totalCap : 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E85D3A" />
      </View>
    );
  }

  const availableActions = features.chat
    ? QUICK_ACTIONS
    : QUICK_ACTIONS.filter(a => a.key !== 'chat');

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <OfflineBanner isOffline={!isConnected} />

      <View style={styles.header}>
        <Text style={styles.greeting}>
          {isVoiceLed ? '👋' : ''} {i18n.t('child.welcome')}, {child?.nickname}!
        </Text>
        {showXp && (
          <View style={styles.xpBadge}>
            <Text style={styles.xpText}>⭐ {balance || 0} {i18n.t('child.credits')}</Text>
          </View>
        )}
      </View>

      {streak > 0 && (
        <View style={styles.streakBanner}>
          <Text style={styles.streakIcon}>🔥</Text>
          <Text style={styles.streakText}>
            {streak} {i18n.t('child.streak')}
          </Text>
        </View>
      )}

      <DailyCapProgress used={timeUsed} total={totalCap} />

      <View style={styles.timeInfo}>
        <View style={styles.timeCard}>
          <Text style={styles.timeIcon}>📚</Text>
          <Text style={styles.timeValue}>{Math.round(dailyUsage.education / 60000)}min</Text>
          <Text style={styles.timeLabel}>{i18n.t('rewards.educationTime')}</Text>
        </View>
        <View style={styles.timeCard}>
          <Text style={styles.timeIcon}>🎮</Text>
          <Text style={styles.timeValue}>{Math.round(dailyUsage.entertainment / 60000)}min</Text>
          <Text style={styles.timeLabel}>{i18n.t('rewards.entertainmentTime')}</Text>
        </View>
        <View style={styles.timeCard}>
          <Text style={styles.timeIcon}>💬</Text>
          <Text style={styles.timeValue}>{Math.round(dailyUsage.social / 60000)}min</Text>
          <Text style={styles.timeLabel}>{i18n.t('rewards.socialTime')}</Text>
        </View>
      </View>

      <View style={styles.quickActionsGrid}>
        {availableActions.map(action => (
          <TouchableOpacity
            key={action.key}
            style={[styles.actionCard, { backgroundColor: action.color + '15', borderColor: action.color }]}
            onPress={() => navigation.navigate(action.screen, { child })}
            activeOpacity={0.7}>
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text style={[styles.actionLabel, { color: action.color }]}>
              {i18n.t(`child.${action.key}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sessionInfo}>
        <Text style={styles.sessionInfoText}>
          {i18n.t('child.sessionComplete')} ~ {Math.round(sessionMs / 60000)} {i18n.t('common.minutes')}
        </Text>
      </View>

      {features.showSearch && (
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>{i18n.t('common.search')}</Text>
        </View>
      )}

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FDF8F5' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8,
  },
  greeting: { fontSize: 24, fontWeight: '700', color: '#2D2D2D' },
  xpBadge: {
    backgroundColor: '#FFF8E1', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6,
  },
  xpText: { fontSize: 13, color: '#F57F17', fontWeight: '600' },
  streakBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFF3E0', marginHorizontal: 24, padding: 10, borderRadius: 12, marginBottom: 8,
  },
  streakIcon: { fontSize: 20, marginRight: 8 },
  streakText: { fontSize: 14, color: '#E67E22', fontWeight: '600' },
  timeInfo: {
    flexDirection: 'row', paddingHorizontal: 24, marginTop: 12, gap: 10,
  },
  timeCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 12,
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  timeIcon: { fontSize: 24, marginBottom: 4 },
  timeValue: { fontSize: 16, fontWeight: '700', color: '#2D2D2D' },
  timeLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  quickActionsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, marginTop: 20, gap: 12,
  },
  actionCard: {
    width: '47%', aspectRatio: 1.3, borderRadius: 20, padding: 16,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  actionIcon: { fontSize: 40, marginBottom: 8 },
  actionLabel: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  sessionInfo: { alignItems: 'center', paddingVertical: 16 },
  sessionInfoText: { fontSize: 12, color: '#AAA' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    marginHorizontal: 24, padding: 12, borderRadius: 12, marginTop: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchPlaceholder: { fontSize: 14, color: '#BBB' },
  footer: { height: 40 },
});
