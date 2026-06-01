import { useMemo } from 'react';
import { getAgeTier, getAgeFromDate, getTierFeatures } from '../utils/ageTier';

export function useAgeTier(birthDate) {
  const tier = useMemo(() => getAgeTier(birthDate), [birthDate]);
  const age = useMemo(() => getAgeFromDate(birthDate), [birthDate]);
  const features = useMemo(() => getTierFeatures(tier), [tier]);

  return {
    tier,
    age,
    features,
    isEarlyChildhood: tier === 'EARLY_CHILDHOOD',
    isMiddleChildhood: tier === 'MIDDLE_CHILDHOOD',
    isEarlyAdolescence: tier === 'EARLY_ADOLESCENCE',
    isLateAdolescence: tier === 'LATE_ADOLESCENCE',
    canChat: features.chat,
    hasTextNav: features.textNav,
    sessionMs: features.sessionMs,
    isVoiceLed: features.voiceLed,
    isIconFirst: features.iconFirst,
    showFeelingsLabels: features.showFeelingsLabels,
    showXp: features.showXp,
    showLeaderboard: features.showLeaderboard,
    showReportCard: features.showReportCard,
    showSearch: features.showSearch,
  };
}
