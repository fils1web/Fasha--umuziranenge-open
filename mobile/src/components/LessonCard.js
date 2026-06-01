import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';
import * as Progress from 'react-native-progress';
import { COLORS } from '../utils/theme';
import { ImigongoCard } from './ImigongoPatterns';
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
          <View style={styles.compactMetaRow}>
            <Svg width="12" height="12" viewBox="0 0 12 12">
              <Circle cx="6" cy="6" r="5" fill="none" stroke={COLORS.imigongoGold} strokeWidth="1" />
              <Line x1="6" y1="6" x2="6" y2="3" stroke={COLORS.imigongoGold} strokeWidth="1" />
              <Line x1="6" y1="6" x2="8" y2="7" stroke={COLORS.imigongoGold} strokeWidth="0.8" />
            </Svg>
            <Text style={styles.compactMeta}>{formatDuration(lesson.duration)}</Text>
          </View>
        </View>
        {progress > 0 && (
          <Progress.Bar
            progress={progress}
            width={40}
            height={4}
            color={COLORS.imigongoGold}
            unfilledColor={COLORS.imigongoGrayLight}
            borderWidth={0}
          />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <ImigongoCard style={styles.cardWrapper}>
        <View style={styles.container}>
          <View style={styles.thumbnail}>
            <Text style={styles.thumbnailIcon}>{lesson.icon || '📖'}</Text>
            <View style={styles.durationBadge}>
              <Svg width="10" height="10" viewBox="0 0 10 10" style={styles.clockIcon}>
                <Circle cx="5" cy="5" r="4" fill="none" stroke={COLORS.imigongoWhite} strokeWidth="1" />
                <Line x1="5" y1="5" x2="5" y2="3" stroke={COLORS.imigongoWhite} strokeWidth="0.8" />
                <Line x1="5" y1="5" x2="6.5" y2="5.5" stroke={COLORS.imigongoWhite} strokeWidth="0.6" />
              </Svg>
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
                color={isComplete ? COLORS.success : COLORS.imigongoGold}
                unfilledColor={COLORS.imigongoGrayLight}
                borderWidth={0}
                style={styles.progressBar}
              />
              <Text style={styles.progressLabel}>
                {isComplete ? i18n.t('education.lessonComplete') : `${Math.round(progress * 100)}%`}
              </Text>
            </View>
          </View>
        </View>
      </ImigongoCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginVertical: 6,
  },
  container: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: COLORS.imigongoCream,
    borderRadius: 10,
    marginVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.imigongoGrayLight,
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  thumbnail: {
    width: 100,
    height: 100,
    backgroundColor: COLORS.imigongoGrayBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 3,
    borderRightColor: COLORS.imigongoRed,
  },
  compactIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.imigongoGrayBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  completeIcon: {
    backgroundColor: COLORS.success,
  },
  inProgressIcon: {
    backgroundColor: COLORS.imigongoGoldLight,
  },
  iconText: {
    fontSize: 14,
    color: COLORS.imigongoEarth,
  },
  thumbnailIcon: {
    fontSize: 32,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: COLORS.imigongoBlack,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  clockIcon: {
    marginRight: 1,
  },
  durationText: {
    fontSize: 10,
    color: COLORS.imigongoWhite,
  },
  info: {
    flex: 1,
    padding: 12,
  },
  compactInfo: {
    flex: 1,
  },
  compactMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
    marginBottom: 4,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
  },
  description: {
    fontSize: 12,
    color: COLORS.imigongoGray,
    lineHeight: 16,
    marginBottom: 8,
  },
  compactMeta: {
    fontSize: 11,
    color: COLORS.imigongoEarthLight,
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
    color: COLORS.imigongoGray,
    minWidth: 60,
    textAlign: 'right',
  },
});
