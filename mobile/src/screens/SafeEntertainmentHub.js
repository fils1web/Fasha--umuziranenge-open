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
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';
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

      <ImigongoHeader style={styles.headerDecoration} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('entertainment.safeFun')}</Text>
        <View style={styles.creditBadge}>
          <Text style={styles.creditText}>⭐ {balance}</Text>
        </View>
      </View>

      <ImigongoDivider style={styles.divider} />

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
        <ActivityIndicator size="large" color={COLORS.imigongoRedLight} style={{ marginTop: 40 }} />
      ) : (
        <View style={styles.contentGrid}>
          {filteredContent.map(item => {
            const needsCredits = item.credits > 0 && item.credits > (balance || 0);
            return (
              <ImigongoCard key={item.id} style={styles.contentCardWrapper}>
                <TouchableOpacity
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
              </ImigongoCard>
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

      <ImigongoDivider style={styles.divider} />

      <View style={styles.folktalesSection}>
        <Text style={styles.folktalesTitle}>{i18n.t('entertainment.folktales')}</Text>
        <Text style={styles.folktalesSubtitle}>{i18n.t('entertainment.folktalesDesc')}</Text>
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.imigongoCream },
  headerDecoration: { marginHorizontal: 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.imigongoCharcoal },
  creditBadge: { backgroundColor: COLORS.imigongoEarth, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  creditText: { fontSize: 14, color: COLORS.imigongoGold, fontWeight: '600' },
  divider: { marginHorizontal: 24, marginVertical: 8 },
  categoryStrip: { paddingHorizontal: 24, marginVertical: 12 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.imigongoWhite, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: COLORS.imigongoRedLight },
  categoryChipActive: { backgroundColor: COLORS.imigongoRed, borderColor: COLORS.imigongoRed },
  categoryIcon: { fontSize: 16, marginRight: 6 },
  categoryLabel: { fontSize: 13, color: COLORS.imigongoCharcoal, fontWeight: '500' },
  categoryLabelActive: { color: COLORS.imigongoWhite },
  dailyLabel: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 12 },
  dailyLabelText: { fontSize: 14, fontWeight: '600', color: COLORS.imigongoGold, textTransform: 'uppercase', letterSpacing: 1 },
  dailyCount: { fontSize: 13, color: COLORS.imigongoGrayLight },
  contentGrid: { paddingHorizontal: 24, gap: 12 },
  contentCardWrapper: { marginBottom: 0 },
  contentCard: { backgroundColor: COLORS.imigongoWhite, borderRadius: 16, padding: 16 },
  contentCardLocked: { opacity: 0.6 },
  contentIcon: { fontSize: 36, marginBottom: 8 },
  contentTitle: { fontSize: 16, fontWeight: '600', color: COLORS.imigongoCharcoal },
  contentTitleEn: { fontSize: 12, color: COLORS.imigongoGray, marginTop: 2 },
  creditReq: { marginTop: 8, backgroundColor: COLORS.imigongoCream, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start', borderWidth: 1, borderColor: COLORS.imigongoGold },
  creditReqMissing: { backgroundColor: COLORS.imigongoRedLight, borderColor: COLORS.imigongoRed },
  creditReqText: { fontSize: 11, color: COLORS.imigongoEarth, fontWeight: '500' },
  earnPrompt: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  earnPromptText: { fontSize: 15, color: COLORS.imigongoGray },
  earnButton: { backgroundColor: COLORS.imigongoGold, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  earnButtonText: { color: COLORS.imigongoCharcoal, fontWeight: '600', fontSize: 15 },
  folktalesSection: { paddingHorizontal: 24, paddingVertical: 16, alignItems: 'center' },
  folktalesTitle: { fontSize: 18, fontWeight: '700', color: COLORS.imigongoEarth, marginBottom: 4 },
  folktalesSubtitle: { fontSize: 12, color: COLORS.imigongoGray, textAlign: 'center' },
  footer: { height: 40 },
});
