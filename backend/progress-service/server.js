'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const path = require('path');

const {
  AppError, ValidationError, NotFoundError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler,
  calculateAgeTier, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.PROGRESS_SERVICE_PORT || 3003;
const STREAK_FREEZE_LIMIT = parseInt(process.env.STREAK_FREEZE_LIMIT || '3');

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'fasha_umuziranenge',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  min: 2, max: 10
});

pool.on('error', (err) => logger.error('Progress DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        family_id UUID NOT NULL,
        event_type VARCHAR(50) NOT NULL,
        subject_id UUID,
        lesson_id UUID,
        metadata JSONB DEFAULT '{}',
        xp_earned INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS child_progress (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        subject_id UUID NOT NULL,
        lessons_completed INT DEFAULT 0,
        total_exercises INT DEFAULT 0,
        correct_exercises INT DEFAULT 0,
        current_difficulty INT DEFAULT 3,
        consecutive_correct INT DEFAULT 0,
        consecutive_wrong INT DEFAULT 0,
        mastery_level FLOAT DEFAULT 0,
        last_activity_at TIMESTAMPTZ,
        UNIQUE(child_id, subject_id)
      );
      CREATE TABLE IF NOT EXISTS learning_streaks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL UNIQUE,
        current_streak INT DEFAULT 0,
        longest_streak INT DEFAULT 0,
        last_activity_date DATE,
        freeze_used INT DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS weekly_checkins (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        week_start DATE NOT NULL,
        mood_score INT,
        energy_level INT,
        social_feeling INT,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(child_id, week_start)
      );
      CREATE TABLE IF NOT EXISTS badges (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        badge_code VARCHAR(50) NOT NULL,
        badge_name VARCHAR(200) NOT NULL,
        earned_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(child_id, badge_code)
      );
      CREATE TABLE IF NOT EXISTS child_summary (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        family_id UUID NOT NULL,
        total_xp INT DEFAULT 0,
        total_lessons INT DEFAULT 0,
        total_minutes INT DEFAULT 0,
        subjects_active INT DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(child_id)
      );
      CREATE INDEX IF NOT EXISTS idx_learning_events_child ON learning_events(child_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_learning_events_family ON learning_events(family_id, created_at);
    `);
    logger.info('Progress DB tables initialized');
  } finally {
    client.release();
  }
}

const eventSchema = z.object({
  childId: z.string().uuid(),
  familyId: z.string().uuid(),
  eventType: z.enum(['lesson_started', 'lesson_completed', 'exercise_answered', 'quiz_completed', 'ganira_session', 'entertainment_viewed', 'social_chat']),
  subjectId: z.string().uuid().optional().nullable(),
  lessonId: z.string().uuid().optional().nullable(),
  metadata: z.object({}).passthrough().optional().nullable(),
  xpEarned: z.number().int().min(0).optional().default(0)
});

const checkinSchema = z.object({
  moodScore: z.number().int().min(1).max(10),
  energyLevel: z.number().int().min(1).max(10),
  socialFeeling: z.number().int().min(1).max(10),
  notes: z.string().max(500).optional().nullable()
});

function calculateXP(eventType, metadata) {
  const xpMap = {
    lesson_completed: 50,
    exercise_answered: 10,
    quiz_completed: 100,
    ganira_session: 75,
    entertainment_viewed: 0,
    social_chat: 5,
    lesson_started: 5
  };
  let xp = xpMap[eventType] || 0;

  if (eventType === 'exercise_answered' && metadata?.correct) xp += 15;
  if (eventType === 'quiz_completed' && metadata?.score >= 80) xp += 50;

  return xp;
}

const BADGE_DEFINITIONS = [
  { code: 'FIRST_LESSON', name: 'First Steps', condition: (s) => s.totalLessons >= 1 },
  { code: 'STREAK_3', name: '3-Day Streak', condition: (s) => s.currentStreak >= 3 },
  { code: 'STREAK_7', name: 'Week Warrior', condition: (s) => s.currentStreak >= 7 },
  { code: 'STREAK_30', name: 'Monthly Master', condition: (s) => s.currentStreak >= 30 },
  { code: 'SUBJECT_MASTER', name: 'Subject Master', condition: (s) => s.subjectsWithMastery >= 1 },
  { code: 'QUIZ_ACE', name: 'Quiz Ace', condition: (s) => s.quizAceCount >= 1 },
  { code: 'GANIRA_5', name: 'Ganira Connector', condition: (s) => s.ganiraSessions >= 5 },
  { code: 'LEARNER_10', name: 'Dedicated Learner', condition: (s) => s.totalLessons >= 10 },
  { code: 'LEARNER_50', name: 'Scholar', condition: (s) => s.totalLessons >= 50 },
  { code: 'CULTURAL_EXPLORER', name: 'Cultural Explorer', condition: (s) => s.culturalContentViewed >= 1 },
  { code: 'HELPER', name: 'Helpful Peer', condition: (s) => s.helpfulChats >= 3 },
];

function evaluateAdaptiveTriggers(progress) {
  const triggers = [];

  if (progress.consecutive_wrong >= 3) {
    triggers.push({ type: 'DECREASE_DIFFICULTY', from: progress.current_difficulty, to: Math.max(1, progress.current_difficulty - 1), reason: '3 consecutive wrong answers' });
  }
  if (progress.consecutive_correct >= 5) {
    triggers.push({ type: 'INCREASE_DIFFICULTY', from: progress.current_difficulty, to: Math.min(10, progress.current_difficulty + 1), reason: '5 consecutive correct answers' });
  }

  return triggers;
}

function spacedRepetitionSchedule(lessonId, score) {
  const intervals = [1, 3, 7, 14, 30];
  let index = 0;
  if (score >= 90) index = 4;
  else if (score >= 75) index = 3;
  else if (score >= 60) index = 2;
  else if (score >= 40) index = 1;
  else index = 0;

  return {
    lessonId,
    score,
    nextReviewDays: intervals[index],
    reviewDate: new Date(Date.now() + intervals[index] * 86400000).toISOString()
  };
}

app.post('/api/progress/events', asyncHandler(async (req, res) => {
  const data = eventSchema.parse(req.body);

  const xp = data.xpEarned || calculateXP(data.eventType, data.metadata);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO learning_events (child_id, family_id, event_type, subject_id, lesson_id, metadata, xp_earned)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [data.childId, data.familyId, data.eventType, data.subjectId || null, data.lessonId || null, JSON.stringify(data.metadata || {}), xp]
    );

    if (data.eventType === 'exercise_answered' && data.subjectId) {
      const isCorrect = data.metadata?.correct === true;
      const progressResult = await client.query(
        'SELECT * FROM child_progress WHERE child_id = $1 AND subject_id = $2',
        [data.childId, data.subjectId]
      );

      if (progressResult.rows.length === 0) {
        await client.query(
          'INSERT INTO child_progress (child_id, subject_id, total_exercises, correct_exercises, consecutive_correct, consecutive_wrong) VALUES ($1, $2, 1, $3, $4, $5)',
          [data.childId, data.subjectId, isCorrect ? 1 : 0, isCorrect ? 1 : 0, isCorrect ? 0 : 1]
        );
      } else {
        const p = progressResult.rows[0];
        await client.query(
          `UPDATE child_progress SET
           total_exercises = total_exercises + 1,
           correct_exercises = correct_exercises + $3,
           consecutive_correct = CASE WHEN $4 THEN consecutive_correct + 1 ELSE 0 END,
           consecutive_wrong = CASE WHEN $4 THEN 0 ELSE consecutive_wrong + 1 END,
           current_difficulty = CASE
             WHEN consecutive_wrong >= 2 THEN GREATEST(1, current_difficulty - 1)
             WHEN consecutive_correct >= 4 THEN LEAST(10, current_difficulty + 1)
             ELSE current_difficulty
           END,
           mastery_level = ROUND((correct_exercises::FLOAT / GREATEST(total_exercises + 1, 1)) * 100, 2),
           last_activity_at = NOW()
           WHERE child_id = $1 AND subject_id = $2`,
          [data.childId, data.subjectId, isCorrect ? 1 : 0, isCorrect]
        );
      }
    }

    if (data.eventType === 'lesson_completed') {
      await client.query(
        `UPDATE child_progress SET
         lessons_completed = lessons_completed + 1,
         last_activity_at = NOW()
         WHERE child_id = $1 AND subject_id = $2`,
        [data.childId, data.subjectId]
      );

      await client.query(
        `INSERT INTO child_summary (child_id, family_id, total_xp, total_lessons, total_minutes)
         VALUES ($1, $2, $3, 1, $4)
         ON CONFLICT (child_id) DO UPDATE SET
         total_xp = child_summary.total_xp + $3,
         total_lessons = child_summary.total_lessons + 1,
         total_minutes = child_summary.total_minutes + $4,
         updated_at = NOW()`,
        [data.childId, data.familyId, xp, data.metadata?.durationMinutes || 15]
      );
    }

    const today = new Date().toISOString().split('T')[0];
    const streakResult = await client.query(
      'SELECT * FROM learning_streaks WHERE child_id = $1',
      [data.childId]
    );

    if (streakResult.rows.length === 0) {
      await client.query(
        'INSERT INTO learning_streaks (child_id, current_streak, longest_streak, last_activity_date) VALUES ($1, 1, 1, $2)',
        [data.childId, today]
      );
    } else {
      const streak = streakResult.rows[0];
      const lastDate = streak.last_activity_date ? new Date(streak.last_activity_date) : null;
      const todayDate = new Date(today);
      let newStreak = streak.current_streak;
      let newLongest = streak.longest_streak;

      if (lastDate && lastDate.toISOString().split('T')[0] === today) {
      } else if (lastDate && (todayDate - lastDate) / 86400000 <= 2) {
        newStreak = streak.current_streak + 1;
        if (newStreak > newLongest) newLongest = newStreak;
      } else if (lastDate && (todayDate - lastDate) / 86400000 > 2) {
        if (streak.freeze_used < STREAK_FREEZE_LIMIT) {
          await client.query('UPDATE learning_streaks SET freeze_used = freeze_used + 1 WHERE child_id = $1', [data.childId]);
        } else {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      await client.query(
        'UPDATE learning_streaks SET current_streak = $2, longest_streak = $3, last_activity_date = $4, updated_at = NOW() WHERE child_id = $1',
        [data.childId, newStreak, newLongest, today]
      );
    }

    await client.query('COMMIT');

    logger.info('Learning event logged', { childId: data.childId, eventType: data.eventType, xp });

    res.status(201).json(successResponse({
      xpEarned: xp,
      eventType: data.eventType,
      timestamp: new Date().toISOString()
    }, 'Event logged', 201));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

app.get('/api/progress/child/:childId', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const summary = await pool.query('SELECT * FROM child_summary WHERE child_id = $1', [childId]);
  const streak = await pool.query('SELECT * FROM learning_streaks WHERE child_id = $1', [childId]);

  const progressResult = await pool.query(
    'SELECT subject_id, lessons_completed, total_exercises, correct_exercises, mastery_level, current_difficulty, last_activity_at FROM child_progress WHERE child_id = $1',
    [childId]
  );

  const recentEvents = await pool.query(
    'SELECT event_type, xp_earned, created_at FROM learning_events WHERE child_id = $1 ORDER BY created_at DESC LIMIT 20',
    [childId]
  );

  const badges = await pool.query(
    'SELECT badge_code, badge_name, earned_at FROM badges WHERE child_id = $1 ORDER BY earned_at DESC',
    [childId]
  );

  const adaptiveTriggers = [];
  for (const p of progressResult.rows) {
    const triggers = evaluateAdaptiveTriggers(p);
    adaptiveTriggers.push(...triggers);
  }

  res.json(successResponse({
    summary: summary.rows[0] || { totalXp: 0, totalLessons: 0, totalMinutes: 0 },
    streak: streak.rows[0] || { currentStreak: 0, longestStreak: 0, freezeUsed: 0 },
    subjectProgress: progressResult.rows,
    recentEvents: recentEvents.rows,
    badges: badges.rows,
    adaptiveTriggers
  }, 'Child progress'));
}));

app.get('/api/progress/child/:childId/subject/:subjectId', asyncHandler(async (req, res) => {
  const { childId, subjectId } = req.params;

  const progressResult = await pool.query(
    'SELECT * FROM child_progress WHERE child_id = $1 AND subject_id = $2',
    [childId, subjectId]
  );

  if (progressResult.rows.length === 0) {
    throw new NotFoundError('No progress found for this child and subject');
  }

  const progress = progressResult.rows[0];

  const recentLessons = await pool.query(
    `SELECT DISTINCT ON (metadata->>'lessonId') metadata->>'lessonId' as lesson_id, created_at
     FROM learning_events WHERE child_id = $1 AND subject_id = $2 AND event_type IN ('lesson_completed', 'exercise_answered')
     ORDER BY metadata->>'lessonId', created_at DESC LIMIT 10`,
    [childId, subjectId]
  );

  const schedule = spacedRepetitionSchedule(subjectId, progress.mastery_level);

  res.json(successResponse({
    ...progress,
    recentLessons: recentLessons.rows,
    spacedRepetition: schedule,
    adaptiveTriggers: evaluateAdaptiveTriggers(progress)
  }, 'Subject progress'));
}));

app.get('/api/progress/child/:childId/report-card', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const summary = await pool.query('SELECT * FROM child_summary WHERE child_id = $1', [childId]);
  const subjectProgress = await pool.query(
    'SELECT cp.*, s.name as subject_name, s.grade FROM child_progress cp JOIN subjects s ON cp.subject_id = s.id WHERE cp.child_id = $1',
    [childId]
  );
  const streak = await pool.query('SELECT * FROM learning_streaks WHERE child_id = $1', [childId]);
  const badges = await pool.query('SELECT badge_name, earned_at FROM badges WHERE child_id = $1 ORDER BY earned_at', [childId]);

  const reportData = {
    childId,
    generatedAt: new Date().toISOString(),
    summary: summary.rows[0] || { totalXp: 0, totalLessons: 0, totalMinutes: 0, subjectsActive: 0 },
    subjectProgress: subjectProgress.rows,
    streak: streak.rows[0] || { currentStreak: 0, longestStreak: 0 },
    badges: badges.rows,
    totalSubjects: subjectProgress.rows.length,
    averageMastery: subjectProgress.rows.length > 0
      ? Math.round(subjectProgress.rows.reduce((s, p) => s + (p.mastery_level || 0), 0) / subjectProgress.rows.length)
      : 0
  };

  const html = generateReportCardHTML(reportData);

  res.json(successResponse({
    ...reportData,
    htmlReport: html
  }, 'Report card generated'));
}));

app.get('/api/progress/child/:childId/streak', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const result = await pool.query('SELECT * FROM learning_streaks WHERE child_id = $1', [childId]);

  if (result.rows.length === 0) {
    return res.json(successResponse({
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null,
      freezeUsed: 0,
      freezeLimit: STREAK_FREEZE_LIMIT
    }, 'No streak data yet'));
  }

  const streak = result.rows[0];
  const today = new Date().toISOString().split('T')[0];
  const isActiveToday = streak.last_activity_date === today;

  res.json(successResponse({
    currentStreak: streak.current_streak,
    longestStreak: streak.longest_streak,
    lastActivityDate: streak.last_activity_date,
    freezeUsed: streak.freeze_used,
    freezeLimit: STREAK_FREEZE_LIMIT,
    isActiveToday,
    needsActivityToday: !isActiveToday && streak.last_activity_date !== new Date(Date.now() - 86400000).toISOString().split('T')[0]
  }, 'Streak info'));
}));

app.post('/api/progress/child/:childId/checkin', asyncHandler(async (req, res) => {
  const { childId } = req.params;
  const data = checkinSchema.parse(req.body);

  const weekStart = getWeekStart();

  await pool.query(
    `INSERT INTO weekly_checkins (child_id, week_start, mood_score, energy_level, social_feeling, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (child_id, week_start) DO UPDATE SET
     mood_score = EXCLUDED.mood_score,
     energy_level = EXCLUDED.energy_level,
     social_feeling = EXCLUDED.social_feeling,
     notes = EXCLUDED.notes`,
    [childId, weekStart, data.moodScore, data.energyLevel, data.socialFeeling, data.notes || null]
  );

  const flags = [];
  if (data.moodScore <= 3) flags.push({ type: 'LOW_MOOD', severity: 'MEDIUM', message: 'Child reported low mood' });
  if (data.energyLevel <= 3) flags.push({ type: 'LOW_ENERGY', severity: 'LOW', message: 'Child reported low energy' });
  if (data.socialFeeling <= 3) flags.push({ type: 'SOCIAL_WITHDRAWAL', severity: 'MEDIUM', message: 'Child reported social withdrawal' });

  logger.info('Weekly checkin recorded', { childId, moodScore: data.moodScore });

  res.json(successResponse({
    weekStart,
    checkinDate: new Date().toISOString(),
    flags: flags.length > 0 ? flags : undefined
  }, 'Check-in recorded'));
}));

app.get('/api/progress/family/:familyId', asyncHandler(async (req, res) => {
  const { familyId } = req.params;

  const totalResult = await pool.query(
    'SELECT COUNT(DISTINCT child_id) as total_children, SUM(total_xp) as total_family_xp, SUM(total_lessons) as total_lessons, SUM(total_minutes) as total_minutes FROM child_summary WHERE family_id = $1',
    [familyId]
  );

  const childrenProgress = await pool.query(
    `SELECT cs.child_id, cs.total_xp, cs.total_lessons, cs.total_minutes,
            ls.current_streak, ls.longest_streak
     FROM child_summary cs
     LEFT JOIN learning_streaks ls ON cs.child_id = ls.child_id
     WHERE cs.family_id = $1`,
    [familyId]
  );

  const recentFamilyEvents = await pool.query(
    'SELECT child_id, event_type, xp_earned, created_at FROM learning_events WHERE family_id = $1 ORDER BY created_at DESC LIMIT 30',
    [familyId]
  );

  res.json(successResponse({
    familySummary: totalResult.rows[0] || { totalChildren: 0, totalFamilyXp: 0, totalLessons: 0, totalMinutes: 0 },
    childrenProgress: childrenProgress.rows,
    recentActivity: recentFamilyEvents.rows
  }, 'Family progress'));
}));

app.get('/api/progress/child/:childId/badges', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const earned = await pool.query(
    'SELECT badge_code, badge_name, earned_at FROM badges WHERE child_id = $1 ORDER BY earned_at DESC',
    [childId]
  );

  const summary = await pool.query('SELECT * FROM child_summary WHERE child_id = $1', [childId]);
  const streak = await pool.query('SELECT current_streak FROM learning_streaks WHERE child_id = $1', [childId]);

  const state = {
    totalLessons: summary.rows[0]?.total_lessons || 0,
    currentStreak: streak.rows[0]?.current_streak || 0,
    subjectsWithMastery: 0,
    quizAceCount: 0,
    ganiraSessions: 0,
    culturalContentViewed: 0,
    helpfulChats: 0
  };

  const earnedCodes = new Set(earned.rows.map(b => b.badge_code));
  const availableBadges = BADGE_DEFINITIONS
    .filter(b => !earnedCodes.has(b.code) && b.condition(state))
    .map(b => ({ code: b.code, name: b.name, status: 'available' }));

  res.json(successResponse({
    earned: earned.rows,
    available: availableBadges,
    totalEarned: earned.rows.length,
    totalAvailable: BADGE_DEFINITIONS.length
  }, 'Badges retrieved'));
}));

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

function generateReportCardHTML(data) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Fasha Umuziranenge - Report Card</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; font-size: 12pt; color: #333; margin: 0; padding: 20px; }
  .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 15px; margin-bottom: 20px; }
  .header h1 { color: #2563eb; margin: 0; font-size: 20pt; }
  .header p { color: #666; margin: 5px 0 0; }
  .summary { display: flex; gap: 15px; margin-bottom: 20px; }
  .summary-card { flex: 1; background: #f0f7ff; border-radius: 8px; padding: 15px; text-align: center; }
  .summary-card .value { font-size: 24pt; font-weight: bold; color: #2563eb; }
  .summary-card .label { font-size: 9pt; color: #666; }
  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
  th { background: #2563eb; color: white; padding: 10px; text-align: left; font-size: 9pt; }
  td { padding: 8px 10px; border-bottom: 1px solid #eee; font-size: 10pt; }
  .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 10px; border-radius: 12px; font-size: 9pt; margin: 3px; }
  .footer { text-align: center; color: #999; font-size: 8pt; margin-top: 30px; border-top: 1px solid #eee; padding-top: 10px; }
</style></head>
<body>
<div class="header">
  <h1>Fasha Umuziranenge</h1>
  <p>Child Development Report Card</p>
  <p>Generated: ${new Date(data.generatedAt).toLocaleDateString('en-RW')}</p>
</div>
<div class="summary">
  <div class="summary-card"><div class="value">${data.summary.totalXp}</div><div class="label">Total XP</div></div>
  <div class="summary-card"><div class="value">${data.summary.totalLessons}</div><div class="label">Lessons</div></div>
  <div class="summary-card"><div class="value">${data.summary.totalMinutes}</div><div class="label">Minutes</div></div>
  <div class="summary-card"><div class="value">${data.streak.currentStreak}</div><div class="label">Day Streak</div></div>
  <div class="summary-card"><div class="value">${data.averageMastery}%</div><div class="label">Avg Mastery</div></div>
</div>
<h3>Subject Progress</h3>
<table><tr><th>Subject</th><th>Grade</th><th>Lessons</th><th>Exercises</th><th>Mastery</th><th>Difficulty</th></tr>
${data.subjectProgress.map(s => `<tr><td>${s.subject_name}</td><td>${s.grade}</td><td>${s.lessons_completed}</td><td>${s.total_exercises}</td><td>${Math.round(s.mastery_level || 0)}%</td><td>${s.current_difficulty}/10</td></tr>`).join('')}
</table>
${data.badges.length > 0 ? `<h3>Badges Earned</h3><p>${data.badges.map(b => `<span class="badge">${b.badge_name}</span>`).join(' ')}</p>` : ''}
<div class="footer">
  <p>Fasha Umuziranenge &mdash; Building brighter futures for Rwandan children</p>
  <p>This report is confidential and intended for parent/guardian use only.</p>
</div>
</body></html>`;
}

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'progress-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Progress Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Progress Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
