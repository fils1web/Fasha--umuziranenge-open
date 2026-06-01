import { AGE_TIERS } from './constants';

export function getAgeTier(birthDate) {
  if (!birthDate) return null;
  const now = new Date();
  const birth = new Date(birthDate);
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  if (age >= 3 && age <= 6) return AGE_TIERS.EARLY_CHILDHOOD;
  if (age >= 7 && age <= 10) return AGE_TIERS.MIDDLE_CHILDHOOD;
  if (age >= 11 && age <= 13) return AGE_TIERS.EARLY_ADOLESCENCE;
  if (age >= 14 && age <= 17) return AGE_TIERS.LATE_ADOLESCENCE;
  return null;
}

export function getAgeFromDate(birthDate) {
  if (!birthDate) return 0;
  const now = new Date();
  const birth = new Date(birthDate);
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function isAgeInRange(birthDate, min, max) {
  const age = getAgeFromDate(birthDate);
  return age >= min && age <= max;
}

export function getTierFeatures(tier) {
  const features = {
    [AGE_TIERS.EARLY_CHILDHOOD]: {
      chat: false,
      textNav: false,
      sessionMs: 5 * 60 * 1000,
      voiceLed: true,
      iconFirst: true,
      showFeelingsLabels: false,
      showXp: false,
      showLeaderboard: false,
      showReportCard: false,
      showSearch: false,
    },
    [AGE_TIERS.MIDDLE_CHILDHOOD]: {
      chat: true,
      textNav: true,
      sessionMs: 20 * 60 * 1000,
      voiceLed: false,
      iconFirst: false,
      showFeelingsLabels: true,
      showXp: true,
      showLeaderboard: true,
      showReportCard: true,
      showSearch: false,
    },
    [AGE_TIERS.EARLY_ADOLESCENCE]: {
      chat: true,
      textNav: true,
      sessionMs: 30 * 60 * 1000,
      voiceLed: false,
      iconFirst: false,
      showFeelingsLabels: true,
      showXp: true,
      showLeaderboard: true,
      showReportCard: true,
      showSearch: true,
    },
    [AGE_TIERS.LATE_ADOLESCENCE]: {
      chat: true,
      textNav: true,
      sessionMs: 30 * 60 * 1000,
      voiceLed: false,
      iconFirst: false,
      showFeelingsLabels: true,
      showXp: false,
      showLeaderboard: false,
      showReportCard: true,
      showSearch: true,
    },
  };
  return features[tier] || features[AGE_TIERS.MIDDLE_CHILDHOOD];
}
