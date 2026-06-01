import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Progress from 'react-native-progress';
import { formatDuration } from '../utils/formatTime';
import i18n from '../locales/i18n';

export function LessonCard({ lesson, onPress, compact }) {
  const progress = lesson.progress || 0;
  const isComplete = progress >= 1;
  const inProgress = progress > 0 && progress < 1;

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress} activeOpacity={0.7}>
        <View style={[styles.compactIcon, isComplete && styles.completeIcon, inProgress && styles.inProgressIcon]}>
          <Text style={styles.iconText}>
            {isComplete ? '✓' : inProgress ? '▶' : '○'}
          </Text>
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle} numberOfLines={1}>{lesson.title}</Text>
          <Text style={styles.compactMeta}>{formatDuration(lesson.duration)}</Text>
        </View>
        {progress > 0 && (
          <Progress.Bar
            progress={progress}
            width={40}
            height={4}
            color="#27AE60"
            unfilledColor="#E8E8E8"
            borderWidth={0}
          />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.thumbnail}>
        <Text style={styles.thumbnailIcon}>{lesson.icon || '📖'}</Text>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(lesson.duration)}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{lesson.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{lesson.description}</Text>
        <View style={styles.progressRow}>
          <Progress.Bar
            progress={progress}
            width={null}
            height={6}
            color={isComplete ? '#27AE60' : '#E85D3A'}
            unfilledColor="#E8E8E8"
            borderWidth={0}
            style={styles.progressBar}
          />
          <Text style={styles.progressLabel}>
            {isComplete ? i18n.t('education.lessonComplete') : `${Math.round(progress * 100)}%`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginVertical: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  thumbnail: {
    width: 100,
    height: 100,
    backgroundColor: '#F5F0EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F0EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  completeIcon: {
    backgroundColor: '#E8F5E9',
  },
  inProgressIcon: {
    backgroundColor: '#FFF3E0',
  },
  iconText: {
    fontSize: 14,
    color: '#666',
  },
  thumbnailIcon: {
    fontSize: 32,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationText: {
    fontSize: 10,
    color: '#FFF',
  },
  info: {
    flex: 1,
    padding: 12,
  },
  compactInfo: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 4,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  description: {
    fontSize: 12,
    color: '#888',
    lineHeight: 16,
    marginBottom: 8,
  },
  compactMeta: {
    fontSize: 11,
    color: '#999',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
  },
  progressLabel: {
    fontSize: 11,
    color: '#888',
    minWidth: 60,
    textAlign: 'right',
  },
});
