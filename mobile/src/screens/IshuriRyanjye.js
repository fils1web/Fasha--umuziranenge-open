import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { LessonCard } from '../components/LessonCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { getSubjects, getLessons } from '../services/content';
import { GRADES, SUBJECTS } from '../utils/constants';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';
import i18n from '../locales/i18n';

export default function IshuriRyanjye({ route, navigation }) {
  const child = route.params?.child;
  const { isConnected } = useNetwork();
  const [selectedGrade, setSelectedGrade] = useState('P1');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (selectedSubject) {
      loadLessons();
    }
  }, [selectedGrade, selectedSubject]);

  async function loadLessons() {
    setLoading(true);
    try {
      const data = await getLessons(selectedSubject.id, selectedGrade);
      setLessons(data.lessons || []);
    } catch (e) {
      console.error('Failed to load lessons:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function handleSubjectPress(subject) {
    setSelectedSubject(subject);
  }

  function handleLessonPress(lesson) {
    navigation.navigate('LessonViewer', { lesson, child });
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadLessons} />}>
      <OfflineBanner isOffline={!isConnected} />

      <ImigongoHeader style={styles.headerDecoration} />

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('education.mySchool')}</Text>
        <Text style={styles.infoText}>{i18n.t('education.dualReview')}</Text>
      </View>

      <ImigongoDivider style={styles.divider} />

      <View style={styles.gradeSelector}>
        <Text style={styles.sectionLabel}>{i18n.t('education.selectGrade')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {GRADES.map(grade => (
            <TouchableOpacity
              key={grade}
              style={[styles.gradeChip, selectedGrade === grade && styles.gradeChipActive]}
              onPress={() => { setSelectedGrade(grade); setSelectedSubject(null); }}>
              <Text style={[styles.gradeChipText, selectedGrade === grade && styles.gradeChipTextActive]}>
                {grade}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {!selectedSubject ? (
        <View style={styles.subjectsGrid}>
          <Text style={styles.sectionLabel}>{i18n.t('education.subjects')}</Text>
          {SUBJECTS.map(subject => (
            <ImigongoCard key={subject.id} style={styles.subjectCardWrapper}>
              <TouchableOpacity
                style={styles.subjectCard}
                onPress={() => handleSubjectPress(subject)}>
                <Text style={styles.subjectIcon}>
                  {subject.id === 'kin' ? '📖' : subject.id === 'en' ? '🌍' : subject.id === 'math' ? '🔢' : subject.id === 'science' ? '🔬' : subject.id === 'social' ? '🏛️' : '💻'}
                </Text>
                <Text style={styles.subjectName}>{subject.label}</Text>
              </TouchableOpacity>
            </ImigongoCard>
          ))}
        </View>
      ) : (
        <View style={styles.lessonsSection}>
          <View style={styles.subjectHeader}>
            <TouchableOpacity onPress={() => setSelectedSubject(null)}>
              <Text style={styles.backLink}>← {i18n.t('common.back')}</Text>
            </TouchableOpacity>
            <Text style={styles.subjectTitle}>{selectedSubject.label}</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.imigongoRedLight} style={{ marginTop: 40 }} />
          ) : lessons.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{i18n.t('education.noLessons')}</Text>
            </View>
          ) : (
            lessons.map(lesson => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                onPress={() => handleLessonPress(lesson)}
              />
            ))
          )}
        </View>
      )}

      <ImigongoDivider style={styles.divider} />

      <View style={styles.offlineNote}>
        <Text style={styles.offlineNoteIcon}>📶</Text>
        <Text style={styles.offlineNoteText}>{i18n.t('education.offlineAvailable')}</Text>
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.imigongoCream },
  headerDecoration: { marginHorizontal: 0 },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.imigongoCharcoal },
  infoText: { fontSize: 11, color: COLORS.imigongoGray, fontStyle: 'italic', marginTop: 4 },
  divider: { marginHorizontal: 24, marginVertical: 8 },
  gradeSelector: { paddingHorizontal: 24, marginVertical: 12 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: COLORS.imigongoGold, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  gradeChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: COLORS.imigongoCream, marginRight: 8, borderWidth: 1, borderColor: COLORS.imigongoGrayLight,
  },
  gradeChipActive: { backgroundColor: COLORS.imigongoRed, borderColor: COLORS.imigongoRed },
  gradeChipText: { fontSize: 13, color: COLORS.imigongoGray, fontWeight: '500' },
  gradeChipTextActive: { color: COLORS.imigongoWhite, fontWeight: '600' },
  subjectsGrid: { paddingHorizontal: 24 },
  subjectCardWrapper: { marginBottom: 10 },
  subjectCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.imigongoWhite,
    borderRadius: 16, padding: 18,
  },
  subjectIcon: { fontSize: 28, marginRight: 16 },
  subjectName: { fontSize: 16, fontWeight: '600', color: COLORS.imigongoCharcoal },
  lessonsSection: { paddingHorizontal: 24 },
  subjectHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  backLink: { fontSize: 15, color: COLORS.imigongoRedLight, fontWeight: '500' },
  subjectTitle: { fontSize: 18, fontWeight: '700', color: COLORS.imigongoCharcoal, flex: 1 },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 15, color: COLORS.imigongoGray },
  offlineNote: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginTop: 16, padding: 12,
  },
  offlineNoteIcon: { fontSize: 16, marginRight: 8 },
  offlineNoteText: { fontSize: 12, color: COLORS.imigongoEarth },
  footer: { height: 40 },
});
