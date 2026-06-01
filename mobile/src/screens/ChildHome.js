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
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';
import i18n from '../locales/i18n';

const QUICK_ACTIONS = [
  { key: 'learn', icon: '📚', screen: 'IshuriRyanjye' },
  { key: 'feel', icon: '💚', screen: 'NgiraInama' },
  { key: 'play', icon: '🧠', screen: 'Nsobanurira' },
  { key: 'chat', icon: '💬', screen: 'SafeChat' },
  { key: 'rewards', icon: '⭐', screen: 'RewardsScreen' },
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
        <ActivityIndicator size="large" color={COLORS.imigongoRedLight} />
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

      <ImigongoHeader style={styles.headerDecoration} />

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

      <ImigongoDivider style={styles.divider} />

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

      <ImigongoDivider style={styles.divider} />

      <View style={styles.quickActionsGrid}>
        {availableActions.map(action => (
          <ImigongoCard key={action.key} style={styles.actionCardWrapper}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate(action.screen, { child })}
              activeOpacity={0.7}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionLabel}>
                {i18n.t(`child.${action.key}`)}
              </Text>
            </TouchableOpacity>
          </ImigongoCard>
        ))}
      </View>

      <View style={styles.sessionInfo}>
        <ImigongoDivider style={styles.dividerSmall} />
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
  container: { flex: 1, backgroundColor: COLORS.imigongoCream },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.imigongoCream },
  headerDecoration: { marginHorizontal: 0 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8,
  },
  greeting: { fontSize: 24, fontWeight: '700', color: COLORS.imigongoCharcoal },
  xpBadge: {
    backgroundColor: COLORS.imigongoEarth, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6,
  },
  xpText: { fontSize: 13, color: COLORS.imigongoGold, fontWeight: '600' },
  streakBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.imigongoGold, marginHorizontal: 24, padding: 10, borderRadius: 12, marginBottom: 8,
  },
  streakIcon: { fontSize: 20, marginRight: 8 },
  streakText: { fontSize: 14, color: COLORS.imigongoCharcoal, fontWeight: '600' },
  divider: { marginHorizontal: 24, marginVertical: 8 },
  dividerSmall: { marginHorizontal: 24, marginVertical: 4 },
  timeInfo: {
    flexDirection: 'row', paddingHorizontal: 24, marginTop: 12, gap: 10,
  },
  timeCard: {
    flex: 1, backgroundColor: COLORS.imigongoCream, borderRadius: 12, padding: 12,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.imigongoRedLight,
    shadowColor: COLORS.imigongoBlack, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  timeIcon: { fontSize: 24, marginBottom: 4 },
  timeValue: { fontSize: 16, fontWeight: '700', color: COLORS.imigongoRed },
  timeLabel: { fontSize: 11, color: COLORS.imigongoGray, marginTop: 2 },
  quickActionsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, marginTop: 12, gap: 12,
  },
  actionCardWrapper: { width: '47%', marginBottom: 0 },
  actionCard: {
    aspectRatio: 1.3, borderRadius: 16, padding: 16,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.imigongoWhite,
  },
  actionIcon: { fontSize: 40, marginBottom: 8 },
  actionLabel: { fontSize: 16, fontWeight: '700', textAlign: 'center', color: COLORS.imigongoCharcoal },
  sessionInfo: { alignItems: 'center', paddingVertical: 16 },
  sessionInfoText: { fontSize: 12, color: COLORS.imigongoGray, marginTop: 8 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.imigongoWhite,
    marginHorizontal: 24, padding: 12, borderRadius: 12, marginTop: 8,
    shadowColor: COLORS.imigongoBlack, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchPlaceholder: { fontSize: 14, color: COLORS.imigongoGrayLight },
  footer: { height: 40 },
});
