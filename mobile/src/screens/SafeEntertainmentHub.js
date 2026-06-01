import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { ContentLock } from '../components/ContentLock';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { useTimeRewards } from '../hooks/useTimeRewards';
import { getDailyEntertainment } from '../services/content';
import i18n from '../locales/i18n';

const CATEGORIES = [
  { id: 'videos', icon: '🎬', labelKey: 'entertainment.videos' },
  { id: 'music', icon: '🎵', labelKey: 'entertainment.music', local: true },
  { id: 'documentaries', icon: '📽️', labelKey: 'entertainment.documentaries' },
  { id: 'animations', icon: '🐱', labelKey: 'entertainment.animations' },
  { id: 'creativity', icon: '🎨', labelKey: 'entertainment.creativity' },
  { id: 'folktales', icon: '📖', labelKey: 'entertainment.folktales' },
];

const FALLBACK_CONTENT = [
  { id: 'f1', categoryId: 'videos', icon: '🎬', titleEn: 'Rwandan Dance', titleKin: 'Umuziki nyarwanda', credits: 1 },
  { id: 'f2', categoryId: 'music', icon: '🎵', titleEn: 'Rwandan Kids Songs', titleKin: 'Indirimbo z\'abana', credits: 0 },
  { id: 'f3', categoryId: 'animations', icon: '🐱', titleEn: 'Animated Stories', titleKin: 'Inkuru zishushanyije', credits: 2 },
  { id: 'f4', categoryId: 'folktales', icon: '📖', titleEn: 'Imigani', titleKin: 'Imigani y\'abakurambere', credits: 1 },
  { id: 'f5', categoryId: 'creativity', icon: '🎨', titleEn: 'Draw & Color', titleKin: 'Shushanya utsinde', credits: 0 },
  { id: 'f6', categoryId: 'documentaries', icon: '📽️', titleEn: 'Rwanda Nature', titleKin: 'Ibisigazwa by\'ibidukikije', credits: 3 },
];

export default function SafeEntertainmentHub({ route, navigation }) {
  const child = route.params?.child;
  const { isConnected } = useNetwork();
  const { balance, capRemaining, totalCap } = useTimeRewards();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadContent();
  }, []);

  async function loadContent() {
    setLoading(true);
    try {
      if (child?.id) {
        const data = await getDailyEntertainment(child.id);
        setContent(data.items || []);
      } else {
        setContent([]);
      }
    } catch (e) {
      setContent(FALLBACK_CONTENT);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const filteredContent = selectedCategory
    ? content.filter(item => item.categoryId === selectedCategory)
    : content;

  const used = totalCap - capRemaining;
  const hasTimeLeft = capRemaining > 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadContent} />}>
      <OfflineBanner isOffline={!isConnected} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('entertainment.safeFun')}</Text>
        <View style={styles.creditBadge}>
          <Text style={styles.creditText}>⭐ {balance}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryStrip}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}>
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[styles.categoryLabel, selectedCategory === cat.id && styles.categoryLabelActive]}>
              {i18n.t(cat.labelKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.dailyLabel}>
        <Text style={styles.dailyLabelText}>{i18n.t('entertainment.dailyCatalog')}</Text>
        <Text style={styles.dailyCount}>{filteredContent.length} {i18n.t('child.entertainment')}</Text>
      </View>

      {!hasTimeLeft ? (
        <ContentLock
          creditsRequired={0}
          reason={i18n.t('child.noMoreTime')}
        />
      ) : loading ? (
        <ActivityIndicator size="large" color="#E85D3A" style={{ marginTop: 40 }} />
      ) : (
        <View style={styles.contentGrid}>
          {filteredContent.map(item => {
            const needsCredits = item.credits > 0 && item.credits > (balance || 0);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.contentCard, needsCredits && styles.contentCardLocked]}
                onPress={() => {
                  if (!needsCredits) {
                  }
                }}
                disabled={needsCredits}>
                <Text style={styles.contentIcon}>{item.icon}</Text>
                <Text style={styles.contentTitle}>{item.titleKin}</Text>
                <Text style={styles.contentTitleEn}>{item.titleEn}</Text>
                {item.credits > 0 && (
                  <View style={[styles.creditReq, needsCredits && styles.creditReqMissing]}>
                    <Text style={styles.creditReqText}>
                      {needsCredits ? `🔒 ${item.credits}⭐` : `✅ ${item.credits}⭐`}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {balance === 0 && (
        <View style={styles.earnPrompt}>
          <Text style={styles.earnPromptText}>{i18n.t('entertainment.earnCredits')}</Text>
          <TouchableOpacity
            style={styles.earnButton}
            onPress={() => navigation.navigate('IshuriRyanjye', { child })}>
            <Text style={styles.earnButtonText}>{i18n.t('child.learn')}</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#2D2D2D' },
  creditBadge: { backgroundColor: '#FFF8E1', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  creditText: { fontSize: 14, color: '#F57F17', fontWeight: '600' },
  categoryStrip: { paddingHorizontal: 24, marginVertical: 12 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: '#E8E8E8' },
  categoryChipActive: { backgroundColor: '#E85D3A', borderColor: '#E85D3A' },
  categoryIcon: { fontSize: 16, marginRight: 6 },
  categoryLabel: { fontSize: 13, color: '#666', fontWeight: '500' },
  categoryLabelActive: { color: '#FFF' },
  dailyLabel: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 12 },
  dailyLabelText: { fontSize: 14, fontWeight: '600', color: '#888', textTransform: 'uppercase', letterSpacing: 1 },
  dailyCount: { fontSize: 13, color: '#AAA' },
  contentGrid: { paddingHorizontal: 24, gap: 12 },
  contentCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  contentCardLocked: { opacity: 0.6 },
  contentIcon: { fontSize: 36, marginBottom: 8 },
  contentTitle: { fontSize: 16, fontWeight: '600', color: '#2D2D2D' },
  contentTitleEn: { fontSize: 12, color: '#888', marginTop: 2 },
  creditReq: { marginTop: 8, backgroundColor: '#E8F5E9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },
  creditReqMissing: { backgroundColor: '#FFEBEE' },
  creditReqText: { fontSize: 11, color: '#2E7D32', fontWeight: '500' },
  earnPrompt: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  earnPromptText: { fontSize: 15, color: '#888' },
  earnButton: { backgroundColor: '#4CAF50', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  earnButtonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  footer: { height: 40 },
});
