import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { useAgeTier } from '../hooks/useAgeTier';
import { getPsychoeducationCategories, getPsychoeducationContent } from '../services/content';
import i18n from '../locales/i18n';

const CATEGORY_MAP = [
  { id: 'emotions', icon: '💖', titleEn: 'Emotions & Feelings', titleKin: 'Amaranga-mumutwe', minAge: 3 },
  { id: 'brain', icon: '🧠', titleEn: 'Brain Development', titleKin: 'Iterambere ry\'ubwonko', minAge: 7 },
  { id: 'puberty', icon: '🌱', titleEn: 'Puberty', titleKin: 'Igihe cy\'ubusumbane', minAge: 11, requiresConsent: true },
  { id: 'relationships', icon: '🤝', titleEn: 'Relationships', titleKin: 'Imibanire', minAge: 7 },
  { id: 'safety', icon: '🛡️', titleEn: 'Safety', titleKin: 'Umutekano', minAge: 3 },
];

const CONTENT_ITEMS = [
  { id: 'c1', categoryId: 'emotions', icon: '😊', titleEn: 'Understanding Your Feelings', titleKin: 'Kumva amaranga-mumutwe yawe', duration: '5 min' },
  { id: 'c2', categoryId: 'emotions', icon: '😌', titleEn: 'When You Feel Calm', titleKin: 'Iyo utuje', duration: '4 min' },
  { id: 'c3', categoryId: 'brain', icon: '🧠', titleEn: 'How Your Brain Grows', titleKin: 'Uko ubwonko bwawe bukura', duration: '8 min' },
  { id: 'c4', categoryId: 'puberty', icon: '🌱', titleEn: 'Growing Up Changes', titleKin: 'Impinduka zo gukura', duration: '10 min', requiresConsent: true },
  { id: 'c5', categoryId: 'relationships', icon: '🤝', titleEn: 'Making Friends', titleKin: 'Gukunda n\'inshuti', duration: '6 min' },
  { id: 'c6', categoryId: 'safety', icon: '🛡️', titleEn: 'Staying Safe', titleKin: 'Kuguma umutekanye', duration: '7 min' },
  { id: 'c7', categoryId: 'safety', icon: '📱', titleEn: 'Online Safety', titleKin: 'Umutekano kuri interineti', duration: '8 min' },
];

export default function Nsobanurira({ route, navigation }) {
  const child = route.params?.child;
  const { isConnected } = useNetwork();
  const { tier, age } = useAgeTier(child?.birthDate);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedContent, setSelectedContent] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const filteredCategories = CATEGORY_MAP.filter(c => age >= c.minAge);

  function getCategoryContent(categoryId) {
    return CONTENT_ITEMS.filter(c => c.categoryId === categoryId && (age >= (c.minAge || 0)));
  }

  function handleContentPress(content) {
    if (content.requiresConsent) {
      return;
    }
    setSelectedContent(content);
  }

  if (selectedContent) {
    return (
      <ScrollView style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => setSelectedContent(null)}>
          <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
        </TouchableOpacity>

        <View style={styles.contentHeader}>
          <Text style={styles.contentIcon}>{selectedContent.icon}</Text>
          <Text style={styles.contentTitle}>
            {selectedContent.titleKin}
          </Text>
          <Text style={styles.contentTitleEn}>{selectedContent.titleEn}</Text>
          <Text style={styles.contentDuration}>{selectedContent.duration}</Text>
        </View>

        <View style={styles.contentBody}>
          <Text style={styles.contentText}>
            {selectedContent.id === 'c1' && 'Amaranga-mumutwe ni ibintu bisanzwe. Buri muntu yumva atandukanye mu bihe bitandukanye. Ni byiza kumenya uko wumva kugirango ubashe kwitaho neza.'}
            {selectedContent.id === 'c2' && 'Kugira amahoro mu mutwe ni byiza. Iyo utuje, ubwonko bwawe bukora neza. Ushobora gutura mu mahoro ukora ibintu byinshi.'}
            {selectedContent.id === 'c3' && 'Ubwonko bwawe bukura buri gihe. Iyo wiga ikintu gishya, ubwonko bwawe bukora imiyoboro mishya. Ni nk\'ukwubaka umuhanda mu bwonko!'}
            {selectedContent.id === 'c4' && 'Iyo ugiye mu gihe cy\'ubusumbane, umubiri wawe urahinduka. Ibi ni ibisanzwe. Impinduka zirimo: gukura, amajwi ahinduka, n\'ibindi.'}
            {selectedContent.id === 'c5' && 'Inshuti ni ingenzi mu buzima. Kugira inshuti nziza bitufasha gukura neza. Gusangira, kumva, no gufasha ni ibintu by\'ingenzi.'}
            {selectedContent.id === 'c6' && 'Umutekano ni ingenzi. Wige kumenya ibintu bishobora kukwangiza. Ujye ubwira ababyeyi bawe iyo hari ikintu kiguteye impungenge.'}
            {selectedContent.id === 'c7' && 'Kuri interineti, ujye witonda. Ntugahura n\'abantu utazi. Ntugatange amakuru yawe. Ubwira ababyeyi bawe iyo hari ikintu kidasanzwe.'}
          </Text>

          <View style={styles.audioSection}>
            <TouchableOpacity
              style={[styles.audioButton, isPlaying && styles.audioButtonActive]}
              onPress={() => setIsPlaying(!isPlaying)}>
              <Text style={styles.audioIcon}>{isPlaying ? '⏸️' : '▶️'}</Text>
              <Text style={styles.audioLabel}>
                {isPlaying ? 'Stop' : i18n.t('psychoeducation.audioNarration')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.readButton}>
              <Text style={styles.readLabel}>{i18n.t('psychoeducation.readByYourself')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner isOffline={!isConnected} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('psychoeducation.explainToMe')}</Text>
        <Text style={styles.ageLabel}>{i18n.t('psychoeducation.contentForAge')}</Text>
      </View>

      {!selectedCategory ? (
        <View style={styles.categoriesGrid}>
          {filteredCategories.map(category => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryCard}
              onPress={() => setSelectedCategory(category.id)}>
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryTitle}>{category.titleKin}</Text>
              <Text style={styles.categoryTitleEn}>{category.titleEn}</Text>
              {category.requiresConsent && (
                <View style={styles.consentBadge}>
                  <Text style={styles.consentText}>{i18n.t('psychoeducation.parentalConsentRequired')}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.contentList}>
          <TouchableOpacity onPress={() => setSelectedCategory(null)}>
            <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
          </TouchableOpacity>

          {getCategoryContent(selectedCategory).map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.contentCard, item.requiresConsent && styles.contentCardLocked]}
              onPress={() => handleContentPress(item)}>
              <Text style={styles.contentCardIcon}>{item.icon}</Text>
              <View style={styles.contentCardInfo}>
                <Text style={styles.contentCardTitle}>{item.titleKin}</Text>
                <Text style={styles.contentCardTitleEn}>{item.titleEn}</Text>
                <Text style={styles.contentCardDuration}>{item.duration}</Text>
              </View>
              {item.requiresConsent && (
                <Text style={styles.lockIcon}>🔒</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  header: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: '#2D2D2D' },
  ageLabel: { fontSize: 13, color: '#888', marginTop: 4 },
  categoriesGrid: { paddingHorizontal: 24, paddingTop: 12, gap: 12 },
  categoryCard: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  categoryIcon: { fontSize: 36, marginBottom: 8 },
  categoryTitle: { fontSize: 18, fontWeight: '600', color: '#2D2D2D' },
  categoryTitleEn: { fontSize: 13, color: '#888', marginTop: 2 },
  consentBadge: { backgroundColor: '#FFF3E0', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginTop: 8, alignSelf: 'flex-start' },
  consentText: { fontSize: 11, color: '#E65100', fontWeight: '500' },
  contentList: { paddingHorizontal: 24, paddingTop: 12, gap: 8 },
  backButton: { padding: 16 },
  backText: { fontSize: 15, color: '#E85D3A', fontWeight: '500', marginBottom: 8 },
  contentCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 14, padding: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  contentCardLocked: { opacity: 0.7 },
  contentCardIcon: { fontSize: 28, marginRight: 14 },
  contentCardInfo: { flex: 1 },
  contentCardTitle: { fontSize: 15, fontWeight: '600', color: '#2D2D2D' },
  contentCardTitleEn: { fontSize: 12, color: '#888' },
  contentCardDuration: { fontSize: 11, color: '#AAA', marginTop: 2 },
  lockIcon: { fontSize: 20, color: '#CCC' },
  contentHeader: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 20 },
  contentIcon: { fontSize: 56, marginBottom: 12 },
  contentTitle: { fontSize: 22, fontWeight: '700', color: '#2D2D2D', textAlign: 'center' },
  contentTitleEn: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 4 },
  contentDuration: { fontSize: 13, color: '#AAA', marginTop: 8 },
  contentBody: { padding: 24 },
  contentText: { fontSize: 16, color: '#2D2D2D', lineHeight: 26, marginBottom: 24 },
  audioSection: { flexDirection: 'row', gap: 12 },
  audioButton: { flex: 1, backgroundColor: '#E85D3A', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  audioButtonActive: { backgroundColor: '#C62828' },
  audioIcon: { fontSize: 18 },
  audioLabel: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  readButton: { flex: 1, backgroundColor: '#F5F0EB', borderRadius: 12, padding: 14, alignItems: 'center', justifyContent: 'center' },
  readLabel: { color: '#666', fontWeight: '600', fontSize: 14 },
  footer: { height: 40 },
});
