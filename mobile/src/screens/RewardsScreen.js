import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import * as Progress from 'react-native-progress';
import { AuthContext } from '../services/context/AuthContext';
import { useTimeRewards } from '../hooks/useTimeRewards';
import { useAgeTier } from '../hooks/useAgeTier';
import { useNetwork } from '../hooks/useNetwork';
import { DailyCapProgress } from '../components/DailyCapProgress';
import { RewardList } from '../components/RewardCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { getStreakInfo, getLeaderboard, getXpBreakdown } from '../services/rewards';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';
import i18n from '../locales/i18n';

export default function RewardsScreen({ route, navigation }) {
  const child = route.params?.child;
  const { activeChild } = useContext(AuthContext);
  const c = child || activeChild;
  const { balance, dailyUsage, capRemaining, totalCap, refreshRewards } = useTimeRewards();
  const { tier, features, showLeaderboard, showXp } = useAgeTier(c?.birthDate);
  const { isConnected } = useNetwork();
  const [streak, setStreak] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [xpBreakdown, setXpBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [c]);

  async function loadData() {
    if (!c?.id) return;
    try {
      const [streakData, lbData, xpData] = await Promise.all([
        getStreakInfo(c.id),
        showLeaderboard ? getLeaderboard(tier) : Promise.resolve([]),
        showXp ? getXpBreakdown(c.id) : Promise.resolve(null),
      ]);
      setStreak(streakData?.streak || 0);
      setLeaderboard(lbData?.entries || []);
      setXpBreakdown(xpData);
    } catch (e) {
      console.error('Rewards load failed:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    Promise.all([loadData(), refreshRewards()]).then(() => setRefreshing(false));
  }

  const used = totalCap - capRemaining;
  const today = new Date();
  const isWeekend = today.getDay() === 0 || today.getDay() === 6;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.imigongoRedLight} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <OfflineBanner isOffline={!isConnected} />

      <ImigongoHeader style={styles.headerDecoration} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('rewards.yourRewards')}</Text>
      </View>

      <ImigongoCard style={styles.balanceCard}>
        <Text style={styles.balanceIcon}>⭐</Text>
        <Text style={styles.balanceValue}>{balance || 0}</Text>
        <Text style={styles.balanceLabel}>{i18n.t('rewards.currentBalance')}</Text>
      </ImigongoCard>

      {streak > 0 && (
        <View style={styles.streakBanner}>
          <Text style={styles.streakIcon}>🔥</Text>
          <Text style={styles.streakText}>
            {streak} {i18n.t('rewards.streakInfo')}
          </Text>
          {isWeekend && (
            <View style={styles.weekendBadge}>
              <Text style={styles.weekendText}>{i18n.t('rewards.weekendBonus')} x2</Text>
            </View>
          )}
        </View>
      )}

      <ImigongoDivider style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('rewards.timeBreakdown')}</Text>
        <View style={styles.usageCards}>
          <View style={styles.usageCard}>
            <Text style={styles.usageIcon}>📚</Text>
            <Text style={styles.usageValue}>{Math.round(dailyUsage.education / 60000)}min</Text>
            <Text style={styles.usageLabel}>{i18n.t('rewards.educationTime')}</Text>
          </View>
          <View style={styles.usageCard}>
            <Text style={styles.usageIcon}>🎮</Text>
            <Text style={styles.usageValue}>{Math.round(dailyUsage.entertainment / 60000)}min</Text>
            <Text style={styles.usageLabel}>{i18n.t('rewards.entertainmentTime')}</Text>
          </View>
          <View style={styles.usageCard}>
            <Text style={styles.usageIcon}>💬</Text>
            <Text style={styles.usageValue}>{Math.round(dailyUsage.social / 60000)}min</Text>
            <Text style={styles.usageLabel}>{i18n.t('rewards.socialTime')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('rewards.dailyCap')}</Text>
        <View style={styles.capProgressContainer}>
          <View style={styles.capBarBg}>
            <View style={[styles.capBarFill, { width: `${totalCap > 0 ? (used / totalCap) * 100 : 0}%` }]} />
            <View style={styles.capMarkers}>
              <View style={styles.capMarker} />
              <View style={styles.capMarker} />
              <View style={styles.capMarker} />
              <View style={styles.capMarker} />
            </View>
          </View>
          <Text style={styles.capText}>
            {Math.round(used / 60000)} / {Math.round(totalCap / 60000)} {i18n.t('common.minutes')}
          </Text>
        </View>
      </View>

      {features.showXp && xpBreakdown && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>XP {i18n.t('child.level')}</Text>
          <View style={styles.xpCard}>
            <Progress.Bar
              progress={xpBreakdown.progress || 0}
              width={null}
              height={12}
              color={COLORS.imigongoRed}
              unfilledColor={COLORS.imigongoCharcoal}
              borderWidth={0}
              borderRadius={6}
            />
            <Text style={styles.xpText}>
              {xpBreakdown.currentXp || 0} / {xpBreakdown.nextLevelXp || 100} XP
            </Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <ImigongoDivider style={styles.dividerSmall} />
        <RewardList />
      </View>

      {showLeaderboard && leaderboard.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{i18n.t('rewards.anonymousLeaderboard')}</Text>
          <ImigongoCard style={styles.leaderboardCard}>
            {leaderboard.slice(0, 10).map((entry, i) => (
              <View key={i} style={[styles.lbRow, i < 3 && styles.lbRowTop]}>
                <Text style={styles.lbRank}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                </Text>
                <Text style={styles.lbName}>{entry.anonymousName || '***'}</Text>
                <Text style={styles.lbXp}>{entry.xp || 0} XP</Text>
              </View>
            ))}
          </ImigongoCard>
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
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.imigongoCharcoal },
  balanceCard: { marginHorizontal: 24, marginBottom: 16, alignItems: 'center', paddingVertical: 24 },
  balanceIcon: { fontSize: 48, marginBottom: 8 },
  balanceValue: { fontSize: 40, fontWeight: '700', color: COLORS.imigongoGold },
  balanceLabel: { fontSize: 14, color: COLORS.imigongoGray, marginTop: 4 },
  divider: { marginHorizontal: 24, marginVertical: 8 },
  dividerSmall: { marginHorizontal: 24, marginVertical: 4 },
  streakBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.imigongoGold, marginHorizontal: 24, padding: 12, borderRadius: 12, marginBottom: 16, gap: 8 },
  streakIcon: { fontSize: 20 },
  streakText: { fontSize: 15, color: COLORS.imigongoCharcoal, fontWeight: '600' },
  weekendBadge: { backgroundColor: COLORS.imigongoRed, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  weekendText: { fontSize: 10, color: COLORS.imigongoWhite, fontWeight: '600' },
  section: { paddingHorizontal: 24, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: COLORS.imigongoCharcoal, marginBottom: 12 },
  usageCards: { flexDirection: 'row', gap: 10 },
  usageCard: { flex: 1, backgroundColor: COLORS.imigongoWhite, borderRadius: 14, padding: 14, alignItems: 'center', shadowColor: COLORS.imigongoBlack, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1, borderTopWidth: 3, borderTopColor: COLORS.imigongoRed },
  usageIcon: { fontSize: 24, marginBottom: 6 },
  usageValue: { fontSize: 18, fontWeight: '700', color: COLORS.imigongoCharcoal },
  usageLabel: { fontSize: 11, color: COLORS.imigongoGray, marginTop: 2 },
  capProgressContainer: { marginTop: 8 },
  capBarBg: { height: 16, backgroundColor: COLORS.imigongoBlack, borderRadius: 8, overflow: 'hidden', position: 'relative' },
  capBarFill: { height: 16, backgroundColor: COLORS.imigongoRed, borderRadius: 8 },
  capMarkers: { flexDirection: 'row', justifyContent: 'space-around', position: 'absolute', top: 0, left: 0, right: 0, height: 16 },
  capMarker: { width: 2, height: 16, backgroundColor: COLORS.imigongoGold },
  capText: { fontSize: 13, color: COLORS.imigongoGray, marginTop: 6, textAlign: 'center' },
  xpCard: { backgroundColor: COLORS.imigongoWhite, borderRadius: 14, padding: 16, shadowColor: COLORS.imigongoBlack, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  xpText: { fontSize: 13, color: COLORS.imigongoGray, marginTop: 8, textAlign: 'center' },
  leaderboardCard: { padding: 12 },
  lbRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.imigongoGrayBg },
  lbRowTop: {},
  lbRank: { fontSize: 16, width: 32, textAlign: 'center' },
  lbName: { flex: 1, fontSize: 14, color: COLORS.imigongoCharcoal, fontWeight: '500' },
  lbXp: { fontSize: 13, color: COLORS.imigongoRed, fontWeight: '600' },
  footer: { height: 40 },
});
