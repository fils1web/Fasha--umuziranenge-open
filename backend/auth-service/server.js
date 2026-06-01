'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const path = require('path');

const {
  generateAccessToken, generateRefreshToken, verifyToken,
  hashNID, calculateAgeTier, ageTierFromKey,
  AppError, ValidationError, NotFoundError, UnauthorizedError, ForbiddenError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 3001;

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
  min: parseInt(process.env.DB_POOL_MIN || '2'),
  max: parseInt(process.env.DB_POOL_MAX || '10'),
});

pool.on('error', (err) => logger.error('Auth DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS families (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nid_hash VARCHAR(128) NOT NULL,
        nid_salt VARCHAR(64) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        pin_hash VARCHAR(128) NOT NULL,
        email VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS children (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
        nickname VARCHAR(50) NOT NULL,
        age_tier VARCHAR(30) NOT NULL,
        age INT NOT NULL,
        avatar VARCHAR(100),
        birth_month INT,
        birth_year INT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT max_children_per_family CHECK (
          (SELECT COUNT(*) FROM children c WHERE c.family_id = children.family_id) <= 6
        )
      );
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS otp_codes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        phone VARCHAR(20) NOT NULL,
        code VARCHAR(6) NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS daily_activity (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        total_minutes INT DEFAULT 0,
        educational_minutes INT DEFAULT 0,
        social_minutes INT DEFAULT 0,
        entertainment_minutes INT DEFAULT 0,
        UNIQUE(family_id, date)
      );
    `);
    logger.info('Auth DB tables initialized');
  } finally {
    client.release();
  }
}

const registerSchema = z.object({
  nid: z.string().min(10).max(20),
  phone: z.string().min(10).max(20),
  pin: z.string().min(4).max(8),
  email: z.string().email().optional().nullable()
});

const verifyOtpSchema = z.object({
  phone: z.string().min(10).max(20),
  code: z.string().length(6)
});

const loginSchema = z.object({
  phone: z.string().min(10).max(20),
  pin: z.string().min(4).max(8)
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1)
});

const recoverSchema = z.object({
  nid: z.string().min(10).max(20),
  newPin: z.string().min(4).max(8)
});

const addChildSchema = z.object({
  nickname: z.string().min(2).max(50),
  age: z.number().int().min(CONSTANTS.MIN_AGE).max(CONSTANTS.MAX_AGE),
  avatar: z.string().max(100).optional().nullable(),
  birthMonth: z.number().int().min(1).max(12).optional().nullable(),
  birthYear: z.number().int().min(2000).max(2030).optional().nullable()
});

function simulateSendOTP(phone, code) {
  logger.info('Simulated SMS', { to: phone, message: `Your Fasha Umuziranenge verification code is: ${code}. Valid for 5 minutes.` });
  return true;
}

function simulateVerifyNID(nid) {
  logger.info('Simulated Irembo NID verification', { nid: nid.substring(0, 4) + '********' });
  return { verified: true, name: 'Verified Parent' };
}

app.post('/api/auth/register', asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const { hash: nidHash, salt: nidSalt } = hashNID(data.nid);

  const existing = await pool.query('SELECT id FROM families WHERE nid_hash = $1', [nidHash]);
  if (existing.rows.length > 0) {
    throw new ValidationError('An account with this NID already exists');
  }

  const nidResult = simulateVerifyNID(data.nid);
  if (!nidResult.verified) {
    throw new ValidationError('NID verification failed');
  }

  const pinHash = await bcrypt.hash(data.pin, parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'));

  const familyResult = await pool.query(
    'INSERT INTO families (nid_hash, nid_salt, phone, pin_hash, email) VALUES ($1, $2, $3, $4, $5) RETURNING id, phone, created_at',
    [nidHash, nidSalt, data.phone, pinHash, data.email || null]
  );
  const family = familyResult.rows[0];

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  await pool.query(
    'INSERT INTO otp_codes (phone, code, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'5 minutes\')',
    [data.phone, otpCode]
  );

  simulateSendOTP(data.phone, otpCode);

  const accessToken = generateAccessToken(
    { familyId: family.id, phone: family.phone, role: 'parent' },
    process.env.JWT_SECRET
  );
  const refreshToken = generateRefreshToken(
    { familyId: family.id },
    process.env.JWT_REFRESH_SECRET
  );

  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await pool.query(
    'INSERT INTO refresh_tokens (family_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
    [family.id, refreshTokenHash]
  );

  logger.info('Parent registered', { familyId: family.id, phone: data.phone.substring(0, 4) + '******' });

  res.status(201).json(successResponse({
    familyId: family.id,
    accessToken,
    refreshToken,
    phoneVerified: false
  }, 'Registration successful. Please verify your phone with the OTP sent.', 201));
}));

app.post('/api/auth/verify-otp', asyncHandler(async (req, res) => {
  const data = verifyOtpSchema.parse(req.body);

  const otpResult = await pool.query(
    'SELECT id, code, expires_at, verified FROM otp_codes WHERE phone = $1 AND verified = FALSE ORDER BY created_at DESC LIMIT 1',
    [data.phone]
  );

  if (otpResult.rows.length === 0) {
    throw new ValidationError('No pending OTP found for this phone number');
  }

  const otp = otpResult.rows[0];
  if (new Date() > new Date(otp.expires_at)) {
    throw new ValidationError('OTP has expired. Please request a new one.');
  }

  if (otp.code !== data.code) {
    throw new ValidationError('Invalid OTP code');
  }

  await pool.query('UPDATE otp_codes SET verified = TRUE WHERE id = $1', [otp.id]);

  const familyResult = await pool.query(
    'SELECT id FROM families WHERE phone = $1',
    [data.phone]
  );

  const accessToken = generateAccessToken(
    { familyId: familyResult.rows[0].id, phone: data.phone, role: 'parent', phoneVerified: true },
    process.env.JWT_SECRET
  );

  res.json(successResponse({ accessToken, phoneVerified: true }, 'Phone verified successfully'));
}));

app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const result = await pool.query(
    'SELECT id, phone, pin_hash, created_at FROM families WHERE phone = $1',
    [data.phone]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid phone or PIN');
  }

  const family = result.rows[0];
  const pinValid = await bcrypt.compare(data.pin, family.pin_hash);
  if (!pinValid) {
    throw new UnauthorizedError('Invalid phone or PIN');
  }

  const accessToken = generateAccessToken(
    { familyId: family.id, phone: family.phone, role: 'parent' },
    process.env.JWT_SECRET
  );
  const refreshToken = generateRefreshToken(
    { familyId: family.id },
    process.env.JWT_REFRESH_SECRET
  );

  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await pool.query(
    'INSERT INTO refresh_tokens (family_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
    [family.id, refreshTokenHash]
  );

  logger.info('Parent logged in', { familyId: family.id });

  res.json(successResponse({
    familyId: family.id,
    accessToken,
    refreshToken
  }, 'Login successful'));
}));

app.post('/api/auth/refresh', asyncHandler(async (req, res) => {
  const data = refreshSchema.parse(req.body);

  const tokens = await pool.query(
    'SELECT id, token_hash, expires_at FROM refresh_tokens WHERE expires_at > NOW() ORDER BY created_at DESC'
  );

  let validToken = null;
  for (const t of tokens.rows) {
    const match = await bcrypt.compare(data.refreshToken, t.token_hash);
    if (match) {
      validToken = t;
      break;
    }
  }

  if (!validToken) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const payload = verifyToken(data.refreshToken, process.env.JWT_REFRESH_SECRET);
  if (!payload.valid) {
    throw new UnauthorizedError('Invalid refresh token');
  }

  await pool.query('DELETE FROM refresh_tokens WHERE id = $1', [validToken.id]);

  const familyResult = await pool.query('SELECT id, phone FROM families WHERE id = $1', [payload.payload.familyId]);
  if (familyResult.rows.length === 0) {
    throw new NotFoundError('Family not found');
  }

  const family = familyResult.rows[0];
  const newAccessToken = generateAccessToken(
    { familyId: family.id, phone: family.phone, role: 'parent' },
    process.env.JWT_SECRET
  );
  const newRefreshToken = generateRefreshToken(
    { familyId: family.id },
    process.env.JWT_REFRESH_SECRET
  );

  const refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
  await pool.query(
    'INSERT INTO refresh_tokens (family_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
    [family.id, refreshTokenHash]
  );

  res.json(successResponse({ accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed'));
}));

app.post('/api/auth/recover', asyncHandler(async (req, res) => {
  const data = recoverSchema.parse(req.body);

  const { hash: nidHash } = hashNID(data.nid);

  const result = await pool.query('SELECT id, nid_salt FROM families WHERE nid_hash = $1', [nidHash]);
  if (result.rows.length === 0) {
    throw new NotFoundError('No account found with this NID');
  }

  const family = result.rows[0];
  const verifyHash = hashNID(data.nid, family.nid_salt);
  if (verifyHash.hash !== nidHash) {
    throw new ValidationError('NID verification failed');
  }

  const pinHash = await bcrypt.hash(data.newPin, parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'));
  await pool.query('UPDATE families SET pin_hash = $1, updated_at = NOW() WHERE id = $2', [pinHash, family.id]);

  await pool.query('DELETE FROM refresh_tokens WHERE family_id = $1', [family.id]);

  logger.info('Account recovered', { familyId: family.id });

  res.json(successResponse(null, 'PIN reset successfully. Please login with your new PIN.'));
}));

app.post('/api/auth/family/child', asyncHandler(async (req, res) => {
  const data = addChildSchema.parse(req.body);
  const familyId = req.user.familyId;

  const countResult = await pool.query('SELECT COUNT(*) as count FROM children WHERE family_id = $1', [familyId]);
  if (parseInt(countResult.rows[0].count) >= CONSTANTS.MAX_CHILDREN_PER_FAMILY) {
    throw new ValidationError(`Maximum of ${CONSTANTS.MAX_CHILDREN_PER_FAMILY} children per family reached`);
  }

  const tier = calculateAgeTier(data.age);
  if (!tier) {
    throw new ValidationError('Age must be between 3 and 17');
  }

  const result = await pool.query(
    'INSERT INTO children (family_id, nickname, age_tier, age, avatar, birth_month, birth_year) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, nickname, age_tier, age, avatar, created_at',
    [familyId, data.nickname, tier.key, data.age, data.avatar || null, data.birthMonth || null, data.birthYear || null]
  );

  logger.info('Child added to family', { familyId, childId: result.rows[0].id, ageTier: tier.key });

  res.status(201).json(successResponse(result.rows[0], 'Child profile added', 201));
}));

app.get('/api/auth/family/children', asyncHandler(async (req, res) => {
  const familyId = req.user.familyId;

  const result = await pool.query(
    'SELECT id, nickname, age_tier, age, avatar, birth_month, birth_year, created_at FROM children WHERE family_id = $1 ORDER BY created_at ASC',
    [familyId]
  );

  res.json(successResponse(result.rows, 'Children retrieved'));
}));

app.delete('/api/auth/family/child/:id', asyncHandler(async (req, res) => {
  const familyId = req.user.familyId;
  const { id } = req.params;

  const result = await pool.query(
    'DELETE FROM children WHERE id = $1 AND family_id = $2 RETURNING id',
    [id, familyId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Child not found or not owned by this family');
  }

  logger.info('Child removed from family', { familyId, childId: id });

  res.json(successResponse(null, 'Child profile removed'));
}));

app.get('/api/auth/parent/dashboard', asyncHandler(async (req, res) => {
  const familyId = req.user.familyId;

  const activityResult = await pool.query(
    'SELECT date, total_minutes, educational_minutes, social_minutes, entertainment_minutes FROM daily_activity WHERE family_id = $1 ORDER BY date DESC LIMIT 7',
    [familyId]
  );

  const childrenResult = await pool.query(
    'SELECT id, nickname, age_tier, age FROM children WHERE family_id = $1',
    [familyId]
  );

  const todayResult = await pool.query(
    'SELECT COALESCE(SUM(total_minutes), 0) as today_minutes FROM daily_activity WHERE family_id = $1 AND date = CURRENT_DATE',
    [familyId]
  );

  res.json(successResponse({
    children: childrenResult.rows,
    dailySummaries: activityResult.rows,
    todayMinutes: parseInt(todayResult.rows[0].today_minutes),
    dailyCapMinutes: CONSTANTS.DAILY_TIME_CAP_MINUTES
  }, 'Dashboard data'));
}));

app.post('/api/auth/logout', asyncHandler(async (req, res) => {
  const familyId = req.user.familyId;
  await pool.query('DELETE FROM refresh_tokens WHERE family_id = $1', [familyId]);
  logger.info('Parent logged out', { familyId });
  res.json(successResponse(null, 'Logged out successfully'));
}));

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Auth Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Auth Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
