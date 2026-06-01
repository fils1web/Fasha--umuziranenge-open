import api from './api';

export async function getBalance(childId) {
  const response = await api.get(`/rewards/${childId}/balance`);
  return response.data;
}

export async function logActivity(childId, activityType, duration, metadata) {
  const response = await api.post('/rewards/activity', {
    childId,
    activityType,
    duration,
    metadata,
    timestamp: new Date().toISOString(),
  });
  return response.data;
}

export async function redeemEntertainment(childId, entertainmentId) {
  const response = await api.post('/rewards/redeem/entertainment', {
    childId,
    entertainmentId,
  });
  return response.data;
}

export async function redeemSocial(childId, minutes) {
  const response = await api.post('/rewards/redeem/social', {
    childId,
    minutes,
  });
  return response.data;
}

export async function getCapStatus(childId) {
  const response = await api.get(`/rewards/${childId}/cap-status`);
  return response.data;
}

export async function getDailyUsage(childId) {
  const response = await api.get(`/rewards/${childId}/daily-usage`);
  return response.data;
}

export async function getStreakInfo(childId) {
  const response = await api.get(`/rewards/${childId}/streak`);
  return response.data;
}

export async function getLeaderboard(ageTier) {
  const response = await api.get('/rewards/leaderboard', {
    params: { ageTier },
  });
  return response.data;
}

export async function getXpBreakdown(childId) {
  const response = await api.get(`/rewards/${childId}/xp-breakdown`);
  return response.data;
}

export async function getWeekendBonus(childId) {
  const response = await api.get(`/rewards/${childId}/weekend-bonus`);
  return response.data;
}

export async function getConversionRates() {
  const response = await api.get('/rewards/conversion-rates');
  return response.data;
}
