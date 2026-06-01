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
        <ActivityIndicator size="large" color="#E85D3A" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <OfflineBanner isOffline={!isConnected} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('parent.dashboard')}</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>{i18n.t('auth.logout')}</Text>
        </TouchableOpacity>
      </View>

      {children.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👶</Text>
          <Text style={styles.emptyText}>{i18n.t('parent.noChildren')}</Text>
        </View>
      ) : (
        <View style={styles.childrenSection}>
          <Text style={styles.sectionTitle}>{i18n.t('parent.children')} ({children.length}/6)</Text>
          {children.map(child => (
            <ChildProfileCard
              key={child.id}
              child={child}
              onPress={() => handleChildPress(child)}
            />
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
          <Text style={styles.sectionTitle}>{i18n.t('parent.dailySummary')}</Text>
          <View style={styles.summaryCard}>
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
        </View>
      )}

      <View style={styles.quickActions}>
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
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FDF8F5' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#2D2D2D' },
  logoutText: { fontSize: 14, color: '#E85D3A', fontWeight: '500' },
  childrenSection: { paddingHorizontal: 24, marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#2D2D2D', marginBottom: 12 },
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFF', marginHorizontal: 24, marginTop: 16,
    borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#E85D3A', borderStyle: 'dashed',
  },
  addButtonDisabled: { borderColor: '#CCC', opacity: 0.6 },
  addButtonIcon: { fontSize: 24, color: '#E85D3A', marginRight: 8, fontWeight: '700' },
  addButtonText: { fontSize: 16, color: '#E85D3A', fontWeight: '600' },
  summarySection: { paddingHorizontal: 24, marginTop: 24 },
  summaryCard: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F5F0EB',
  },
  summaryLabel: { fontSize: 14, color: '#666' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#2D2D2D' },
  quickActions: { paddingHorizontal: 24, marginTop: 24 },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionButton: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  actionIcon: { fontSize: 24, marginBottom: 4 },
  actionText: { fontSize: 13, color: '#666' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
  footer: { height: 40 },
});
