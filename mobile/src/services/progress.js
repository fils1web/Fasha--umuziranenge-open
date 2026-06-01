import api from './api';

export async function logEvent(childId, eventType, data) {
  const response = await api.post('/progress/events', {
    childId,
    eventType,
    data,
    timestamp: new Date().toISOString(),
  });
  return response.data;
}

export async function getProgress(childId) {
  const response = await api.get(`/progress/${childId}`);
  return response.data;
}

export async function getSubjectProgress(childId, subjectId) {
  const response = await api.get(`/progress/${childId}/subjects/${subjectId}`);
  return response.data;
}

export async function getLessonProgress(childId, lessonId) {
  const response = await api.get(`/progress/${childId}/lessons/${lessonId}`);
  return response.data;
}

export async function getReportCard(childId, grade) {
  const response = await api.get(`/progress/${childId}/report-card`, {
    params: { grade },
  });
  return response.data;
}

export async function getStreak(childId) {
  const response = await api.get(`/progress/${childId}/streak`);
  return response.data;
}

export async function postCheckin(childId, feelingId, note) {
  const response = await api.post('/progress/checkins', {
    childId,
    feelingId,
    note,
    timestamp: new Date().toISOString(),
  });
  return response.data;
}

export async function getCheckinHistory(childId) {
  const response = await api.get(`/progress/${childId}/checkins`);
  return response.data;
}

export async function getDailySummary(childId) {
  const response = await api.get(`/progress/${childId}/daily-summary`);
  return response.data;
}

export async function getWeeklyMentalHealthPrompt(childId) {
  const response = await api.get(`/progress/${childId}/weekly-prompt`);
  return response.data;
}

export async function completeLesson(childId, lessonId, score) {
  const response = await api.post('/progress/lessons/complete', {
    childId,
    lessonId,
    score,
    completedAt: new Date().toISOString(),
  });
  return response.data;
}
