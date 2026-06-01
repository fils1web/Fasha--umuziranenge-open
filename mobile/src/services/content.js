import api from './api';

export async function getSubjects(grade) {
  const response = await api.get('/content/subjects', {
    params: { grade },
  });
  return response.data;
}

export async function getLessons(subjectId, grade) {
  const response = await api.get('/content/lessons', {
    params: { subjectId, grade },
  });
  return response.data;
}

export async function getLesson(lessonId) {
  const response = await api.get(`/content/lessons/${lessonId}`);
  return response.data;
}

export async function getLessonVideo(lessonId) {
  const response = await api.get(`/content/lessons/${lessonId}/video`);
  return response.data;
}

export async function getLessonExercises(lessonId) {
  const response = await api.get(`/content/lessons/${lessonId}/exercises`);
  return response.data;
}

export async function getLessonQuiz(lessonId) {
  const response = await api.get(`/content/lessons/${lessonId}/quiz`);
  return response.data;
}

export async function submitExercise(lessonId, answers) {
  const response = await api.post(`/content/lessons/${lessonId}/exercises/submit`, {
    answers,
  });
  return response.data;
}

export async function submitQuiz(lessonId, answers) {
  const response = await api.post(`/content/lessons/${lessonId}/quiz/submit`, {
    answers,
  });
  return response.data;
}

export async function getDailyEntertainment(childId) {
  const response = await api.get('/content/entertainment/daily', {
    params: { childId },
  });
  return response.data;
}

export async function getEntertainmentCategories() {
  const response = await api.get('/content/entertainment/categories');
  return response.data;
}

export async function getEntertainmentItem(itemId) {
  const response = await api.get(`/content/entertainment/${itemId}`);
  return response.data;
}

export async function getPsychoeducationContent(category, ageTier) {
  const response = await api.get('/content/psychoeducation', {
    params: { category, ageTier },
  });
  return response.data;
}

export async function getPsychoeducationCategories(ageTier) {
  const response = await api.get('/content/psychoeducation/categories', {
    params: { ageTier },
  });
  return response.data;
}

export async function getContentItemAudio(contentId) {
  const response = await api.get(`/content/psychoeducation/${contentId}/audio`);
  return response.data;
}
