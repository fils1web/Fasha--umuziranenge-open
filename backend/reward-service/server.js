'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const Redis = require('ioredis');
const crypto = require('crypto');
const path = require('path');

const {
  AppError, ValidationError, NotFoundError, ForbiddenError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.REWARD_SERVICE_PORT || 3005;
const DAILY_CAP = parseInt(process.env.DAILY_TIME_CAP_MINUTES || '120');

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '256kb' }));

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'fasha_umuziranenge',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  min: 2, max: 10
});

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  retryStrategy: (times) => Math.min(times * 50, 2000)
});

redis.on('error', (err) => logger.warn('Redis connection error', { error: err.message }));

pool.on('error', (err) => logger.error('Reward DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS reward_ledger (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        activity_type VARCHAR(50) NOT NULL,
        source VARCHAR(50) NOT NULL,
        educational_minutes INT DEFAULT 0,
        social_minutes INT DEFAULT 0,
        entertainment_minutes INT DEFAULT 0,
        credits_earned INT DEFAULT 0,
        xp_earned INT DEFAULT 0,
        metadata JSONB DEFAULT '{}',
        ledger_hash VARCHAR(128) NOT NULL,
        previous_hash VARCHAR(128),
        tamper_check VARCHAR(64) DEFAULT 'valid',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS reward_balances (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL UNIQUE,
        credit_balance INT DEFAULT 0,
        total_educational_minutes INT DEFAULT 0,
        total_social_minutes INT DEFAULT 0,
        total_entertainment_minutes INT DEFAULT 0,
        total_xp INT DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS reward_redemptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        redemption_type VARCHAR(30) NOT NULL,
        minutes_awarded INT NOT NULL,
        credits_spent INT NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS daily_usage (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        educational_minutes INT DEFAULT 0,
        social_minutes INT DEFAULT 0,
        entertainment_minutes INT DEFAULT 0,
        total_minutes INT DEFAULT 0,
        UNIQUE(child_id, date)
      );
      CREATE TABLE IF NOT EXISTS streak_bonuses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        streak_length INT NOT NULL,
        bonus_type VARCHAR(50) NOT NULL,
        minutes_awarded INT NOT NULL,
        applied_date DATE NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(child_id, applied_date)
      );
      CREATE INDEX IF NOT EXISTS idx_ledger_child ON reward_ledger(child_id, created_at);
    `);
    logger.info('Reward DB tables initialized');
  } finally {
    client.release();
  }
}

const eventSchema = z.object({
  childId: z.string().uuid(),
  activityType: z.enum(['lesson_completed', 'exercise_answered', 'quiz_completed', 'ganira_session', 'entertainment_viewed', 'social_chat', 'streak_milestone', 'quiz_ace', 'cultural_content']),
  durationMinutes: z.number().int().min(0).max(DAILY_CAP).default(0),
  metadata: z.object({}).passthrough().optional().nullable()
});

const redeemEntertainmentSchema = z.object({
  childId: z.string().uuid(),
  lessonMinutes: z.number().int().min(15)
});

const redeemSocialSchema = z.object({
  childId: z.string().uuid(),
  studyMinutes: z.number().int().min(30)
});

const REWARD_MAPPING = {
  LESSON_MINUTE: { educational: 1, social: 0, entertainment: 0, credits: 0 },
  LESSON_MODULE: { educational: 15, social: 0, entertainment: 15, credits: 10 },
  STUDY_30MIN: { educational: 0, social: 5, entertainment: 0, credits: 5 },
  STREAK_5_DAY: { educational: 0, social: 0, entertainment: 30, credits: 25, bonusType: 'weekend' },
  QUIZ_80: { educational: 0, social: 0, entertainment: 0, credits: 20, bonusType: 'cultural' },
  GANIRA_SESSION: { educational: 0, social: 0, entertainment: 0, credits: 15 }
};

function computeLedgerHash(entry) {
  const data = `${entry.childId}|${entry.activityType}|${entry.educationalMinutes}|${entry.socialMinutes}|${entry.entertainmentMinutes}|${entry.creditsEarned}|${entry.createdAt || new Date().toISOString()}|${entry.previousHash || ''}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

function verifyLedgerChain(entries) {
  for (let i = 0; i < entries.length; i++) {
    const expectedHash = computeLedgerHash(entries[i]);
    if (entries[i].ledger_hash !== expectedHash) {
      return { valid: false, tamperedIndex: i, expected: expectedHash, found: entries[i].ledger_hash };
    }
    if (i > 0 && entries[i].previous_hash !== entries[i - 1].ledger_hash) {
      return { valid: false, tamperedIndex: i, reason: 'chain_break' };
    }
  }
  return { valid: true };
}

async function getDailyUsage(childId, date) {
  const cacheKey = `usage:${childId}:${date}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const result = await pool.query(
    'SELECT * FROM daily_usage WHERE child_id = $1 AND date = $2',
    [childId, date]
  );

  const usage = result.rows[0] || {
    child_id: childId,
    date: date,
    educational_minutes: 0,
    social_minutes: 0,
    entertainment_minutes: 0,
    total_minutes: 0
  };

  await redis.setex(cacheKey, 60, JSON.stringify(usage));
  return usage;
}

async function getUsageBreakdown(childId, date) {
  return getDailyUsage(childId, date);
}

async function checkDailyCap(childId, date, requestedMinutes) {
  const usage = await getDailyUsage(childId, date);
  const newTotal = usage.total_minutes + requestedMinutes;
  return {
    allowed: newTotal <= DAILY_CAP,
    currentTotal: usage.total_minutes,
    remaining: Math.max(0, DAILY_CAP - usage.total_minutes),
    requested: requestedMinutes,
    wouldExceed: newTotal > DAILY_CAP
  };
}

app.get('/api/rewards/child/:childId/balance', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const cacheKey = `balance:${childId}`;
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(successResponse(JSON.parse(cached), 'Balance retrieved'));

  const result = await pool.query('SELECT * FROM reward_balances WHERE child_id = $1', [childId]);

  const balance = result.rows[0] || {
    child_id: childId,
    credit_balance: 0,
    total_educational_minutes: 0,
    total_social_minutes: 0,
    total_entertainment_minutes: 0,
    total_xp: 0
  };

  await redis.setex(cacheKey, 30, JSON.stringify(balance));
  res.json(successResponse(balance, 'Balance retrieved'));
}));

app.post('/api/rewards/events', asyncHandler(async (req, res) => {
  const data = eventSchema.parse(req.body);
  const today = new Date().toISOString().split('T')[0];

  const capCheck = await checkDailyCap(data.childId, today, data.durationMinutes);
  if (!capCheck.allowed) {
    throw new ForbiddenError(`Daily cap of ${DAILY_CAP} minutes reached. Remaining: ${capCheck.remaining} minutes.`);
  }

  let reward = null;
  let bonusApplied = false;
  let streakBonus = null;

  switch (data.activityType) {
    case 'lesson_completed':
      reward = { educational: Math.min(data.durationMinutes || 15, DAILY_CAP), social: 0, entertainment: Math.floor((data.durationMinutes || 15) / 15) * 15, credits: Math.floor((data.durationMinutes || 15) / 15) * 10 };
      break;
    case 'quiz_completed':
      reward = { educational: 5, social: 0, entertainment: 0, credits: 10 };
      if ((data.metadata?.score || 0) >= 80) {
        reward.credits += 20;
        bonusApplied = true;
      }
      break;
    case 'ganira_session':
      reward = { educational: 0, social: 0, entertainment: 0, credits: 15 };
      break;
    case 'exercise_answered':
      reward = { educational: 2, social: 0, entertainment: 0, credits: 2 };
      break;
    case 'entertainment_viewed':
      reward = { educational: 0, social: 0, entertainment: Math.min(data.durationMinutes || 15, DAILY_CAP), credits: 0 };
      break;
    case 'social_chat':
      reward = { educational: 0, social: Math.min(data.durationMinutes || 5, DAILY_CAP), entertainment: 0, credits: 0 };
      break;
    case 'quiz_ace':
      reward = { educational: 0, social: 0, entertainment: 0, credits: 20 };
      bonusApplied = true;
      break;
    default:
      reward = { educational: 0, social: 0, entertainment: 0, credits: 0 };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const lastEntry = await client.query(
      'SELECT ledger_hash FROM reward_ledger WHERE child_id = $1 ORDER BY created_at DESC LIMIT 1',
      [data.childId]
    );
    const previousHash = lastEntry.rows.length > 0 ? lastEntry.rows[0].ledger_hash : null;

    const entry = {
      childId: data.childId,
      activityType: data.activityType,
      educationalMinutes: reward.educational,
      socialMinutes: reward.social,
      entertainmentMinutes: reward.entertainment,
      creditsEarned: reward.credits,
      xpEarned: data.metadata?.xp || 0,
      previousHash
    };
    entry.ledgerHash = computeLedgerHash({ ...entry, createdAt: new Date().toISOString() });

    await client.query(
      `INSERT INTO reward_ledger (child_id, activity_type, educational_minutes, social_minutes, entertainment_minutes, credits_earned, xp_earned, ledger_hash, previous_hash, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [data.childId, data.activityType, reward.educational, reward.social, reward.entertainment, reward.credits, data.metadata?.xp || 0,
       entry.ledgerHash, previousHash, JSON.stringify(data.metadata || {})]
    );

    await client.query(
      `INSERT INTO reward_balances (child_id, credit_balance, total_educational_minutes, total_social_minutes, total_entertainment_minutes, total_xp)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (child_id) DO UPDATE SET
       credit_balance = reward_balances.credit_balance + $2,
       total_educational_minutes = reward_balances.total_educational_minutes + $3,
       total_social_minutes = reward_balances.total_social_minutes + $4,
       total_entertainment_minutes = reward_balances.total_entertainment_minutes + $5,
       total_xp = reward_balances.total_xp + $6,
       updated_at = NOW()`,
      [data.childId, reward.credits, reward.educational, reward.social, reward.entertainment, data.metadata?.xp || 0]
    );

    await client.query(
      `INSERT INTO daily_usage (child_id, date, educational_minutes, social_minutes, entertainment_minutes, total_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (child_id, date) DO UPDATE SET
       educational_minutes = daily_usage.educational_minutes + $3,
       social_minutes = daily_usage.social_minutes + $4,
       entertainment_minutes = daily_usage.entertainment_minutes + $5,
       total_minutes = daily_usage.total_minutes + $6`,
      [data.childId, today, reward.educational, reward.social, reward.entertainment,
       reward.educational + reward.social + reward.entertainment]
    );

    await redis.del(`balance:${data.childId}`);
    await redis.del(`usage:${data.childId}:${today}`);

    await client.query('COMMIT');

    logger.info('Reward event processed', { childId: data.childId, activity: data.activityType, credits: reward.credits });

    res.status(201).json(successResponse({
      reward,
      bonusApplied,
      ledgerHash: entry.ledgerHash,
      dailyRemaining: capCheck.remaining - (reward.educational + reward.social + reward.entertainment)
    }, 'Event processed', 201));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

app.get('/api/rewards/child/:childId/usage', asyncHandler(async (req, res) => {
  const { childId } = req.params;
  const today = new Date().toISOString().split('T')[0];

  const usage = await getUsageBreakdown(childId, today);

  res.json(successResponse({
    childId,
    date: today,
    educationalMinutes: usage.educational_minutes,
    socialMinutes: usage.social_minutes,
    entertainmentMinutes: usage.entertainment_minutes,
    totalMinutes: usage.total_minutes,
    dailyCap: DAILY_CAP,
    remainingMinutes: Math.max(0, DAILY_CAP - usage.total_minutes)
  }, 'Usage breakdown'));
}));

app.post('/api/rewards/redeem/entertainment', asyncHandler(async (req, res) => {
  const data = redeemEntertainmentSchema.parse(req.body);
  const today = new Date().toISOString().split('T')[0];

  const creditsNeeded = Math.floor(data.lessonMinutes / 15) * 10;
  const entertainmentMinutes = Math.floor(data.lessonMinutes / 15) * 15;

  const balanceResult = await pool.query('SELECT credit_balance FROM reward_balances WHERE child_id = $1', [data.childId]);
  const balance = balanceResult.rows[0];

  if (!balance || balance.credit_balance < creditsNeeded) {
    throw new ValidationError(`Insufficient credits. Need ${creditsNeeded}, have ${balance?.credit_balance || 0}`);
  }

  const capCheck = await checkDailyCap(data.childId, today, entertainmentMinutes);
  if (!capCheck.allowed) {
    throw new ForbiddenError(`Daily cap exceeded. Remaining: ${capCheck.remaining} minutes.`);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      'UPDATE reward_balances SET credit_balance = credit_balance - $2, total_entertainment_minutes = total_entertainment_minutes + $3, updated_at = NOW() WHERE child_id = $1',
      [data.childId, creditsNeeded, entertainmentMinutes]
    );

    await client.query(
      `INSERT INTO daily_usage (child_id, date, entertainment_minutes, total_minutes)
       VALUES ($1, $2, $3, $3)
       ON CONFLICT (child_id, date) DO UPDATE SET
       entertainment_minutes = daily_usage.entertainment_minutes + $3,
       total_minutes = daily_usage.total_minutes + $3`,
      [data.childId, today, entertainmentMinutes]
    );

    await client.query(
      'INSERT INTO reward_redemptions (child_id, redemption_type, minutes_awarded, credits_spent) VALUES ($1, $2, $3, $4)',
      [data.childId, 'entertainment', entertainmentMinutes, creditsNeeded]
    );

    await redis.del(`balance:${data.childId}`);
    await redis.del(`usage:${data.childId}:${today}`);

    await client.query('COMMIT');

    res.json(successResponse({
      entertainmentMinutesAwarded: entertainmentMinutes,
      creditsSpent: creditsNeeded,
      remainingCredits: balance.credit_balance - creditsNeeded,
      dailyRemaining: capCheck.remaining - entertainmentMinutes
    }, 'Entertainment time redeemed'));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

app.post('/api/rewards/redeem/social', asyncHandler(async (req, res) => {
  const data = redeemSocialSchema.parse(req.body);
  const today = new Date().toISOString().split('T')[0];

  const studyBlocks = Math.floor(data.studyMinutes / 30);
  const socialMinutes = studyBlocks * 5;

  if (socialMinutes === 0) {
    throw new ValidationError('Need at least 30 minutes of study to redeem social time');
  }

  const capCheck = await checkDailyCap(data.childId, today, socialMinutes);
  if (!capCheck.allowed) {
    throw new ForbiddenError(`Daily cap exceeded. Remaining: ${capCheck.remaining} minutes.`);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO daily_usage (child_id, date, social_minutes, total_minutes)
       VALUES ($1, $2, $3, $3)
       ON CONFLICT (child_id, date) DO UPDATE SET
       social_minutes = daily_usage.social_minutes + $3,
       total_minutes = daily_usage.total_minutes + $3`,
      [data.childId, today, socialMinutes]
    );

    await client.query(
      'INSERT INTO reward_redemptions (child_id, redemption_type, minutes_awarded, credits_spent) VALUES ($1, $2, $3, 0)',
      [data.childId, 'social', socialMinutes]
    );

    await redis.del(`usage:${data.childId}:${today}`);

    await client.query('COMMIT');

    res.json(successResponse({
      socialMinutesAwarded: socialMinutes,
      studyMinutesRequired: data.studyMinutes,
      dailyRemaining: capCheck.remaining - socialMinutes
    }, 'Social time redeemed'));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

app.get('/api/rewards/child/:childId/cap-status', asyncHandler(async (req, res) => {
  const { childId } = req.params;
  const today = new Date().toISOString().split('T')[0];

  const capCheck = await checkDailyCap(childId, today, 0);

  res.json(successResponse({
    childId,
    date: today,
    usedMinutes: capCheck.currentTotal,
    capMinutes: DAILY_CAP,
    remainingMinutes: capCheck.remaining,
    percentageUsed: Math.round((capCheck.currentTotal / DAILY_CAP) * 100),
    isCapReached: capCheck.currentTotal >= DAILY_CAP
  }, 'Cap status'));
}));

app.get('/api/rewards/child/:childId/ledger/verify', asyncHandler(async (req, res) => {
  const { childId } = req.params;

  const entries = await pool.query(
    'SELECT * FROM reward_ledger WHERE child_id = $1 ORDER BY created_at ASC',
    [childId]
  );

  const verification = verifyLedgerChain(entries.rows);

  res.json(successResponse({
    childId,
    totalEntries: entries.rows.length,
    verification,
    tamperDetected: !verification.valid
  }, 'Ledger verification'));
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'reward-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Reward Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Reward Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
