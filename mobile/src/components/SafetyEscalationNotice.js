import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polygon, Line, Circle } from 'react-native-svg';
import { COLORS } from '../utils/theme';

export function SafetyEscalationNotice({ visible }) {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <Svg width="100%" height={8} viewBox="0 0 300 8" style={styles.topPattern}>
        <Polygon points="0,0 10,8 20,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="20,8 30,0 40,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="40,0 50,8 60,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="60,8 70,0 80,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="80,0 90,8 100,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="100,8 110,0 120,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="120,0 130,8 140,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="140,8 150,0 160,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="160,0 170,8 180,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="180,8 190,0 200,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="200,0 210,8 220,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="220,8 230,0 240,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="240,0 250,8 260,0" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="260,8 270,0 280,8" fill={COLORS.imigongoGold} opacity="0.3" />
        <Polygon points="280,0 290,8 300,0" fill={COLORS.imigongoGold} opacity="0.3" />
      </Svg>
      <View style={styles.content}>
        <Svg width="32" height="32" viewBox="0 0 32 32" style={styles.shieldIcon}>
          <Polygon points="16,2 30,8 30,16 30,16 16,30 2,16 2,8" fill={COLORS.imigongoWhite} opacity="0.2" />
          <Polygon points="16,2 30,8 30,16 30,16 16,30 2,16 2,8" fill="none" stroke={COLORS.imigongoWhite} strokeWidth="1.5" />
          <Polygon points="16,6 24,9 24,15 24,15 16,24 8,15 8,9" fill={COLORS.imigongoWhite} opacity="0.15" />
          <Circle cx="16" cy="14" r="3" fill={COLORS.imigongoWhite} opacity="0.4" />
          <Line x1="16" y1="17" x2="16" y2="21" stroke={COLORS.imigongoWhite} strokeWidth="1.5" opacity="0.6" />
          <Circle cx="16" cy="25" r="1" fill={COLORS.imigongoWhite} opacity="0.5" />
        </Svg>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Umuntu ukwitaho aje kuganira nawe</Text>
          <Text style={styles.subtitle}>
            Someone who cares is joining the conversation
          </Text>
          <Text style={styles.note}>
            Ibyo uvuga bishobora kumenyekana n'ababyeyi bawe niba hari ikibazo cy'umutekano
          </Text>
          <Text style={styles.noteEn}>
            What you say may be shared with your parents if there is a safety concern
          </Text>
        </View>
      </View>
    </View>
  );
}

export function AITransparencyNotice({ visible }) {
  if (!visible) return null;

  return (
    <View style={styles.aiContainer}>
      <Text style={styles.aiIcon}>🤖</Text>
      <View style={styles.textContainer}>
        <Text style={styles.aiTitle}>Ndi porogaramu ya AI / I am an AI program</Text>
        <Text style={styles.aiText}>
          Ntabwo ndi umuganga. Ntabwo nshobora gupima indwara.
        </Text>
        <Text style={styles.aiText}>
          I am not a doctor. I cannot diagnose medical conditions.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.imigongoRed,
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  topPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
  },
  shieldIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.imigongoWhite,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.imigongoGoldLight,
    marginBottom: 8,
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: COLORS.imigongoWhite,
    opacity: 0.85,
    fontStyle: 'italic',
    marginTop: 4,
  },
  noteEn: {
    fontSize: 12,
    color: COLORS.imigongoWhite,
    opacity: 0.75,
    fontStyle: 'italic',
    marginTop: 2,
  },
  aiContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.imigongoCream,
    padding: 12,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.imigongoGrayLight,
  },
  aiIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  aiTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.imigongoEarth,
    marginBottom: 4,
  },
  aiText: {
    fontSize: 12,
    color: COLORS.imigongoGray,
    marginTop: 2,
  },
});
