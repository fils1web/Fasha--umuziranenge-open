'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');

const {
  AppError, ValidationError, NotFoundError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler,
  calculateAgeTier, ageTierFromKey, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.CONTENT_SERVICE_PORT || 3002;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '5mb' }));

app.use((req, res, next) => {
  res.setHeader('CF-Cache-Status', 'HIT');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

const upload = multer({
  dest: process.env.UPLOAD_DIR || path.join(__dirname, 'uploads'),
  limits: { fileSize: 50 * 1024 * 1024 }
});

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'fasha_umuziranenge',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  min: 2, max: 10
});

pool.on('error', (err) => logger.error('Content DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL,
        grade VARCHAR(20) NOT NULL,
        description TEXT,
        icon VARCHAR(100),
        curriculum_code VARCHAR(50),
        sort_order INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS lessons (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        title VARCHAR(300) NOT NULL,
        description TEXT,
        video_url VARCHAR(500),
        hls_playlist_url VARCHAR(500),
        duration_minutes INT DEFAULT 15,
        age_tier VARCHAR(30),
        grade VARCHAR(20),
        curriculum_standard VARCHAR(100),
        learning_objectives TEXT[],
        materials_needed TEXT[],
        sort_order INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS exercises (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        question TEXT NOT NULL,
        options JSONB,
        correct_answer TEXT,
        explanation TEXT,
        type VARCHAR(30) DEFAULT 'multiple_choice',
        difficulty INT DEFAULT 1,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS entertainment_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL,
        description TEXT,
        age_tier VARCHAR(30),
        icon VARCHAR(100),
        sort_order INT DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS entertainment_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES entertainment_categories(id) ON DELETE CASCADE,
        title VARCHAR(300) NOT NULL,
        description TEXT,
        media_url VARCHAR(500),
        duration_minutes INT,
        age_tier VARCHAR(30),
        type VARCHAR(50) DEFAULT 'video',
        sort_order INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS content_reviews (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        content_type VARCHAR(50) NOT NULL,
        content_id UUID NOT NULL,
        reviewer_id VARCHAR(100) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ
      );
    `);
    logger.info('Content DB tables initialized');
  } finally {
    client.release();
  }
}

const GRADES = ['P1','P2','P3','P4','P5','P6','S1','S2','S3','S4','S5','S6'];

app.get('/api/content/subjects', asyncHandler(async (req, res) => {
  const { grade } = req.query;
  let query = 'SELECT id, name, grade, description, icon, curriculum_code, sort_order FROM subjects';
  const params = [];
  if (grade && GRADES.includes(grade.toUpperCase())) {
    query += ' WHERE grade = $1 ORDER BY sort_order ASC';
    params.push(grade.toUpperCase());
  } else if (grade) {
    throw new ValidationError(`Invalid grade. Must be one of: ${GRADES.join(', ')}`);
  } else {
    query += ' ORDER BY grade ASC, sort_order ASC';
  }

  const result = await pool.query(query, params);
  res.json(successResponse(result.rows, 'Subjects retrieved'));
}));

app.get('/api/content/subjects/:id/lessons', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { ageTier } = req.query;

  let query = 'SELECT id, subject_id, title, description, video_url, hls_playlist_url, duration_minutes, age_tier, grade, curriculum_standard, learning_objectives, materials_needed, sort_order FROM lessons WHERE subject_id = $1 AND status = \'active\'';
  const params = [id];

  if (ageTier) {
    const tier = ageTierFromKey(ageTier.toUpperCase());
    if (tier) {
      query += ' AND (age_tier = $2 OR age_tier IS NULL)';
      params.push(tier.key);
    }
  }

  query += ' ORDER BY sort_order ASC';

  const subjectResult = await pool.query('SELECT id, name FROM subjects WHERE id = $1', [id]);
  if (subjectResult.rows.length === 0) {
    throw new NotFoundError('Subject not found');
  }

  const result = await pool.query(query, params);
  res.json(successResponse({
    subject: subjectResult.rows[0],
    lessons: result.rows
  }, 'Lessons retrieved'));
}));

app.get('/api/content/lessons/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    'SELECT id, subject_id, title, description, video_url, hls_playlist_url, duration_minutes, age_tier, grade, curriculum_standard, learning_objectives, materials_needed FROM lessons WHERE id = $1 AND status = \'active\'',
    [id]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Lesson not found');
  }

  const lesson = result.rows[0];
  const cdnBase = process.env.CDN_BASE_URL || 'https://cdn.fasha-umuziranenge.rw';

  if (lesson.video_url && !lesson.video_url.startsWith('http')) {
    lesson.video_url = `${cdnBase}/videos/${lesson.video_url}`;
  }
  if (lesson.hls_playlist_url && !lesson.hls_playlist_url.startsWith('http')) {
    lesson.hls_playlist_url = `${cdnBase}/hls/${lesson.hls_playlist_url}`;
  }

  res.json(successResponse(lesson, 'Lesson retrieved'));
}));

app.get('/api/content/lessons/:id/exercises', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const lessonResult = await pool.query('SELECT id FROM lessons WHERE id = $1', [id]);
  if (lessonResult.rows.length === 0) {
    throw new NotFoundError('Lesson not found');
  }

  const result = await pool.query(
    'SELECT id, question, options, type, difficulty, sort_order FROM exercises WHERE lesson_id = $1 ORDER BY sort_order ASC',
    [id]
  );

  res.json(successResponse({
    lessonId: id,
    exercises: result.rows
  }, 'Exercises retrieved'));
}));

app.post('/api/content/lessons/:id/complete', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const childId = req.headers['x-child-id'];

  const lessonResult = await pool.query('SELECT id, title, duration_minutes FROM lessons WHERE id = $1', [id]);
  if (lessonResult.rows.length === 0) {
    throw new NotFoundError('Lesson not found');
  }

  logger.info('Lesson completed', { lessonId: id, childId });
  res.json(successResponse({
    lessonId: id,
    completedAt: new Date().toISOString(),
    xpAwarded: 50
  }, 'Lesson marked as complete'));
}));

app.get('/api/content/bundles/grade/:grade', asyncHandler(async (req, res) => {
  const { grade } = req.params;

  if (!GRADES.includes(grade.toUpperCase())) {
    throw new ValidationError(`Invalid grade. Must be one of: ${GRADES.join(', ')}`);
  }

  const subjectsResult = await pool.query(
    'SELECT id, name, description FROM subjects WHERE grade = $1 ORDER BY sort_order',
    [grade.toUpperCase()]
  );

  const bundle = {
    grade: grade.toUpperCase(),
    subjects: [],
    totalSizeMB: 0,
    createdAt: new Date().toISOString()
  };

  for (const subject of subjectsResult.rows) {
    const lessonsResult = await pool.query(
      'SELECT id, title, description, duration_minutes FROM lessons WHERE subject_id = $1 AND status = \'active\' ORDER BY sort_order',
      [subject.id]
    );

    const lessons = lessonsResult.rows.map(l => ({
      ...l,
      videoUrl: `${process.env.CDN_BASE_URL || 'https://cdn.fasha-umuziranenge.rw'}/videos/${subject.id}/${l.id}.mp4`,
      estimatedSizeMB: Math.round((l.duration_minutes || 15) * 0.8 * 10) / 10
    }));

    const subjectSize = lessons.reduce((sum, l) => sum + (l.estimatedSizeMB || 0), 0);
    bundle.totalSizeMB += subjectSize;

    bundle.subjects.push({
      ...subject,
      lessons,
      estimatedSizeMB: Math.round(subjectSize * 10) / 10
    });
  }

  bundle.totalSizeMB = Math.round(bundle.totalSizeMB * 10) / 10;

  if (bundle.totalSizeMB > parseInt(process.env.MAX_OFFLINE_BUNDLE_MB || '15')) {
    bundle.warning = `Bundle size (${bundle.totalSizeMB}MB) exceeds recommended maximum of ${process.env.MAX_OFFLINE_BUNDLE_MB || 15}MB`;
    bundle.canDownload = false;
  } else {
    bundle.canDownload = true;
  }

  res.json(successResponse(bundle, 'Offline bundle generated'));
}));

app.get('/api/content/entertainment/daily/:ageTier', asyncHandler(async (req, res) => {
  const { ageTier } = req.params;
  const tier = ageTierFromKey(ageTier.toUpperCase());

  if (!tier) {
    throw new ValidationError(`Invalid age tier. Must be one of: ${['EARLY_CHILDHOOD','MIDDLE_CHILDHOOD','EARLY_ADOLESCENCE','LATE_ADOLESCENCE'].join(', ')}`);
  }

  const result = await pool.query(
    `SELECT e.id, e.title, e.description, e.media_url, e.duration_minutes, e.type, c.name as category
     FROM entertainment_items e
     LEFT JOIN entertainment_categories c ON e.category_id = c.id
     WHERE (e.age_tier = $1 OR e.age_tier IS NULL)
     ORDER BY e.sort_order ASC
     LIMIT 20`,
    [tier.key]
  );

  const cdnBase = process.env.CDN_BASE_URL || 'https://cdn.fasha-umuziranenge.rw';
  const items = result.rows.map(item => ({
    ...item,
    media_url: item.media_url && !item.media_url.startsWith('http') ? `${cdnBase}/entertainment/${item.media_url}` : item.media_url
  }));

  res.json(successResponse({
    ageTier: tier.key,
    date: new Date().toISOString().split('T')[0],
    items
  }, 'Daily entertainment catalog'));
}));

app.get('/api/content/entertainment/categories', asyncHandler(async (req, res) => {
  const { ageTier } = req.query;

  let query = 'SELECT id, name, description, age_tier, icon, sort_order FROM entertainment_categories';
  const params = [];

  if (ageTier) {
    const tier = ageTierFromKey(ageTier.toUpperCase());
    if (tier) {
      query += ' WHERE (age_tier = $1 OR age_tier IS NULL) ORDER BY sort_order ASC';
      params.push(tier.key);
    } else {
      query += ' ORDER BY sort_order ASC';
    }
  } else {
    query += ' ORDER BY sort_order ASC';
  }

  const result = await pool.query(query, params);
  res.json(successResponse(result.rows, 'Categories retrieved'));
}));

app.post('/api/content/admin/upload', upload.single('content'), asyncHandler(async (req, res) => {
  const { contentType, metadata } = req.body;

  if (!req.file) {
    throw new ValidationError('Content file is required');
  }

  let parsedMetadata;
  try {
    parsedMetadata = metadata ? JSON.parse(metadata) : {};
  } catch {
    throw new ValidationError('Invalid metadata JSON');
  }

  const contentId = uuidv4();

  await pool.query(
    'INSERT INTO content_reviews (content_type, content_id, reviewer_id, status) VALUES ($1, $2, $3, \'pending\')',
    [contentType || 'lesson', contentId, req.user?.familyId || 'admin']
  );

  logger.info('Content uploaded for review', { contentId, contentType, filename: req.file.originalname });

  res.status(201).json(successResponse({
    contentId,
    filename: req.file.originalname,
    size: req.file.size,
    status: 'pending_review',
    message: 'Content uploaded and queued for dual review'
  }, 'Content uploaded', 201));
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'content-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Content Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Content Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
