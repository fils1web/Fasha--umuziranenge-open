import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { getChildren, setActiveChild } from '../services/auth';
import { getDailySummary } from '../services/progress';
import { ChildProfileCard } from '../components/ChildProfileCard';
import { DailyCapProgress } from '../components/DailyCapProgress';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { DAILY_TIME_CAP_MS } from '../utils/constants';
import i18n from '../locales/i18n';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';

export default function ParentDashboard({ navigation }) {
  const { children, setChildren, setActiveChild: setActive, activeChild, logout } = useContext(AuthContext);
  const { isConnected } = useNetwork();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dailySummaries, setDailySummaries] = useState({});

  const fetchChildren = useCallback(async () => {
    try {
      const data = await getChildren();
      setChildren(data.children || []);
      if (data.children?.length > 0 && !activeChild) {
        setActive(data.children[0]);
      }
      const summaries = {};
      for (const child of data.children || []) {
        try {
          const summary = await getDailySummary(child.id);
          summaries[child.id] = summary;
        } catch (e) {
          summaries[child.id] = null;
        }
      }
      setDailySummaries(summaries);
    } catch (error) {
      console.error('Failed to load children:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  function onRefresh() {
    setRefreshing(true);
    fetchChildren();
  }

  function handleChildPress(child) {
    setActive(child);
    navigation.navigate('ChildHome', { child });
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.imigongoGold} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.imigongoGold} />}>
      <OfflineBanner isOffline={!isConnected} />

      <ImigongoHeader style={styles.header} />

      <View style={styles.headerRow}>
        <Text style={styles.title}>{i18n.t('parent.dashboard')}</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>{i18n.t('auth.logout')}</Text>
        </TouchableOpacity>
      </View>

      <ImigongoDivider style={{ marginBottom: 16 }} />

      {children.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>{i18n.t('parent.noChildren')}</Text>
        </View>
      ) : (
        <View style={styles.childrenSection}>
          <Text style={styles.sectionTitle}>{i18n.t('parent.children')} ({children.length}/6)</Text>
          {children.map(child => (
            <ImigongoCard key={child.id} style={styles.childCard}>
              <ChildProfileCard
                child={child}
                onPress={() => handleChildPress(child)}
              />
            </ImigongoCard>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={[styles.addButton, children.length >= 6 && styles.addButtonDisabled]}
        onPress={() => navigation.navigate('AddChildProfile')}
        disabled={children.length >= 6}>
        <Text style={styles.addButtonIcon}>+</Text>
        <Text style={styles.addButtonText}>
          {children.length >= 6 ? i18n.t('parent.maxChildrenReached') : i18n.t('parent.addChild')}
        </Text>
      </TouchableOpacity>

      {activeChild && dailySummaries[activeChild.id] && (
        <View style={styles.summarySection}>
          <ImigongoDivider style={{ marginBottom: 12 }} />
          <Text style={styles.sectionTitle}>{i18n.t('parent.dailySummary')}</Text>
          <ImigongoCard>
            <View style={styles.summaryCardInner}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{i18n.t('parent.learningActivity')}</Text>
                <Text style={styles.summaryValue}>
                  {Math.round((dailySummaries[activeChild.id]?.learningTime || 0) / 60000)} min
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{i18n.t('parent.emotionalCheckin')}</Text>
                <Text style={styles.summaryValue}>
                  {dailySummaries[activeChild.id]?.checkins || 0}x
                </Text>
              </View>
              <DailyCapProgress
                used={dailySummaries[activeChild.id]?.totalTime || 0}
                total={DAILY_TIME_CAP_MS}
              />
            </View>
          </ImigongoCard>
        </View>
      )}

      <View style={styles.quickActions}>
        <ImigongoDivider style={{ marginBottom: 12 }} />
        <Text style={styles.sectionTitle}>{i18n.t('parent.quickActions')}</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('AddChildProfile')}>
            <Text style={styles.actionIcon}>➕</Text>
            <Text style={styles.actionText}>{i18n.t('parent.addChild')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionText}>{i18n.t('parent.settings')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.imigongoBlack,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.imigongoBlack,
  },
  header: {
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.imigongoCream,
  },
  logoutText: {
    fontSize: 14,
    color: COLORS.imigongoGold,
    fontWeight: '600',
  },
  childrenSection: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.imigongoGold,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  childCard: {
    marginBottom: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.imigongoCharcoal,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: COLORS.imigongoGold,
    borderStyle: 'dashed',
  },
  addButtonDisabled: {
    borderColor: COLORS.imigongoGray,
    opacity: 0.5,
  },
  addButtonIcon: {
    fontSize: 24,
    color: COLORS.imigongoGold,
    marginRight: 8,
    fontWeight: '700',
  },
  addButtonText: {
    fontSize: 16,
    color: COLORS.imigongoGold,
    fontWeight: '600',
  },
  summarySection: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  summaryCardInner: {
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.imigongoGrayLight,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.imigongoCharcoal,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.imigongoRed,
  },
  quickActions: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.imigongoCharcoal,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.imigongoEarth,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 13,
    color: COLORS.imigongoCream,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.imigongoGray,
  },
  footer: {
    height: 40,
  },
});
