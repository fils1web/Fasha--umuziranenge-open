import React from 'react';
import Svg, { Polygon, Line, Circle, Rect, Defs, Pattern, G } from 'react-native-svg';
import { View, StyleSheet } from 'react-native';

const BLACK = '#1A1A1A';
const WHITE = '#FFFFFF';
const RED = '#B83A2A';
const CREAM = '#FFF8F0';
const GOLD = '#D4A017';

export function ImigongoHeader({ style }) {
  const w = 400;
  const h = 80;
  const cx = w / 2;
  return (
    <View style={[{ alignItems: 'center', overflow: 'hidden' }, style]}>
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <Pattern id="zigzag" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <Polygon points="0,0 10,20 20,0" fill={RED} opacity="0.15" />
          </Pattern>
          <Pattern id="dots" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
            <Circle cx="6" cy="6" r="1.5" fill={GOLD} opacity="0.2" />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width={w} height={h} fill={BLACK} />
        <Rect x="0" y="0" width={w} height={h} fill="url(#zigzag)" />
        <Rect x="0" y="0" width={w} height={h} fill="url(#dots)" />
        <Line x1="0" y1={h - 1} x2={w} y2={h - 1} stroke={RED} strokeWidth="3" />
        <Line x1="0" y1="0" x2={w} y2="0" stroke={GOLD} strokeWidth="2" />
        <G opacity="0.08">
          <Circle cx={cx - 120} cy={h / 2} r="18" fill="none" stroke={WHITE} strokeWidth="1" />
          <Circle cx={cx - 120} cy={h / 2} r="12" fill="none" stroke={WHITE} strokeWidth="1" />
          <Circle cx={cx - 120} cy={h / 2} r="6" fill={RED} />
          <Circle cx={cx + 120} cy={h / 2} r="18" fill="none" stroke={WHITE} strokeWidth="1" />
          <Circle cx={cx + 120} cy={h / 2} r="12" fill="none" stroke={WHITE} strokeWidth="1" />
          <Circle cx={cx + 120} cy={h / 2} r="6" fill={RED} />
        </G>
        <G opacity="0.12">
          <Polygon points={`${cx - 200},${h / 2} ${cx - 190},${h / 2 - 15} ${cx - 180},${h / 2}`} fill={RED} />
          <Polygon points={`${cx - 180},${h / 2} ${cx - 170},${h / 2 - 15} ${cx - 160},${h / 2}`} fill={WHITE} />
          <Polygon points={`${cx + 160},${h / 2} ${cx + 170},${h / 2 - 15} ${cx + 180},${h / 2}`} fill={RED} />
          <Polygon points={`${cx + 180},${h / 2} ${cx + 190},${h / 2 - 15} ${cx + 200},${h / 2}`} fill={WHITE} />
        </G>
      </Svg>
    </View>
  );
}

export function ImigongoDivider({ color = RED, thickness = 2, style }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', height: 20 }, style]}>
      <Svg width="100%" height="20" viewBox="0 0 300 20">
        <Line x1="0" y1="10" x2="100" y2="10" stroke={color} strokeWidth={thickness} opacity="0.3" />
        <Polygon points="140,10 150,2 160,10 150,18" fill={color} opacity="0.6" />
        <Polygon points="150,10 160,2 170,10 160,18" fill={GOLD} opacity="0.4" />
        <Line x1="200" y1="10" x2="300" y2="10" stroke={color} strokeWidth={thickness} opacity="0.3" />
      </Svg>
    </View>
  );
}

export function ImigongoCard({ children, style }) {
  return (
    <View style={[styles.imigongoCard, style]}>
      <Svg width="100%" height={6} viewBox="0 0 300 6" style={styles.cardBorderTop}>
        <Defs>
          <Pattern id="cardBorder" x="0" y="0" width="12" height="6" patternUnits="userSpaceOnUse">
            <Polygon points="0,0 3,6 6,0 9,6 12,0" fill={RED} />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="300" height="6" fill="url(#cardBorder)" />
      </Svg>
      {children}
      <Svg width="100%" height={6} viewBox="0 0 300 6" style={styles.cardBorderBottom}>
        <Defs>
          <Pattern id="cardBorderB" x="0" y="0" width="12" height="6" patternUnits="userSpaceOnUse">
            <Polygon points="6,6 3,0 0,6" fill={GOLD} />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="300" height="6" fill="url(#cardBorderB)" />
      </Svg>
    </View>
  );
}

export function ImigongoCornerAccent({ style }) {
  return (
    <View style={[{ position: 'absolute', width: 40, height: 40 }, style]}>
      <Svg width="40" height="40" viewBox="0 0 40 40">
        <Polygon points="0,0 20,0 20,20" fill={RED} opacity="0.3" />
        <Polygon points="0,0 40,0 40,5 0,5" fill={GOLD} opacity="0.4" />
        <Polygon points="0,0 0,40 5,40 5,0" fill={GOLD} opacity="0.4" />
        <Circle cx="10" cy="10" r="3" fill={RED} opacity="0.5" />
      </Svg>
    </View>
  );
}

export function ImigongoLoadingIcon() {
  return (
    <Svg width="60" height="60" viewBox="0 0 60 60">
      <Circle cx="30" cy="30" r="28" fill="none" stroke={RED} strokeWidth="2" opacity="0.3" />
      <Circle cx="30" cy="30" r="20" fill="none" stroke={GOLD} strokeWidth="1.5" opacity="0.4" />
      <Circle cx="30" cy="30" r="12" fill="none" stroke={RED} strokeWidth="2" opacity="0.6" />
      <Polygon points="30,18 34,26 42,26 36,32 38,40 30,36 22,40 24,32 18,26 26,26" fill={GOLD} opacity="0.5" />
      <Circle cx="30" cy="30" r="4" fill={RED} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  imigongoCard: {
    backgroundColor: CREAM,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardBorderTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  cardBorderBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
