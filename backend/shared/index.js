'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SeverityLevel = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
});

const AgeTier = Object.freeze({
  EARLY_CHILDHOOD: { key: 'EARLY_CHILDHOOD', label: 'Early Childhood (3-6)', min: 3, max: 6 },
  MIDDLE_CHILDHOOD: { key: 'MIDDLE_CHILDHOOD', label: 'Middle Childhood (7-10)', min: 7, max: 10 },
  EARLY_ADOLESCENCE: { key: 'EARLY_ADOLESCENCE', label: 'Early Adolescence (11-13)', min: 11, max: 13 },
  LATE_ADOLESCENCE: { key: 'LATE_ADOLESCENCE', label: 'Late Adolescence (14-17)', min: 14, max: 17 }
});

const AGE_TIERS = [AgeTier.EARLY_CHILDHOOD, AgeTier.MIDDLE_CHILDHOOD, AgeTier.EARLY_ADOLESCENCE, AgeTier.LATE_ADOLESCENCE];

function calculateAgeTier(age) {
  if (age >= 3 && age <= 6) return AgeTier.EARLY_CHILDHOOD;
  if (age >= 7 && age <= 10) return AgeTier.MIDDLE_CHILDHOOD;
  if (age >= 11 && age <= 13) return AgeTier.EARLY_ADOLESCENCE;
  if (age >= 14 && age <= 17) return AgeTier.LATE_ADOLESCENCE;
  return null;
}

function ageTierFromKey(key) {
  return AGE_TIERS.find(t => t.key === key) || null;
}

const CONSTANTS = Object.freeze({
  DAILY_TIME_CAP_MINUTES: 120,
  MAX_CHILDREN_PER_FAMILY: 6,
  MIN_AGE: 3,
  MAX_AGE: 17,
  MAX_CHAT_MESSAGE_LENGTH: 500,
  APP_NAME: 'Fasha Umuziranenge'
});

function generateAccessToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, {
    expiresIn: expiresIn || process.env.JWT_EXPIRY || '24h',
    issuer: 'fasha-umuziranenge',
    audience: 'fasha-api'
  });
}

function generateRefreshToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, {
    expiresIn: expiresIn || process.env.JWT_REFRESH_EXPIRY || '7d',
    issuer: 'fasha-umuziranenge',
    audience: 'fasha-api'
  });
}

function verifyToken(token, secret) {
  try {
    return { valid: true, payload: jwt.verify(token, secret, { issuer: 'fasha-umuziranenge', audience: 'fasha-api' }) };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

function hashNID(nid, salt) {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(nid, useSalt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt: useSalt };
}

class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

const logger = {
  levels: { error: 0, warn: 1, info: 2, http: 3, debug: 4 },
  currentLevel: 2,

  setLevel(level) {
    this.currentLevel = this.levels[level] !== undefined ? this.levels[level] : 2;
  },

  _log(level, message, meta) {
    if (this.levels[level] <= this.currentLevel) {
      const entry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        ...(meta ? { meta } : {}),
        service: process.env.SERVICE_NAME || 'unknown'
      };
      if (level === 'error') {
        console.error(JSON.stringify(entry));
      } else if (level === 'warn') {
        console.warn(JSON.stringify(entry));
      } else {
        console.log(JSON.stringify(entry));
      }
    }
  },

  error(message, meta) { this._log('error', message, meta); },
  warn(message, meta) { this._log('warn', message, meta); },
  info(message, meta) { this._log('info', message, meta); },
  http(message, meta) { this._log('http', message, meta); },
  debug(message, meta) { this._log('debug', message, meta); }
};

function successResponse(data, message = 'Success', statusCode = 200) {
  return {
    success: true,
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString()
  };
}

function errorResponse(message, statusCode = 500, errors = null) {
  const response = {
    success: false,
    statusCode,
    message,
    timestamp: new Date().toISOString()
  };
  if (errors) response.errors = errors;
  return response;
}

function paginatedResponse(data, total, page, limit) {
  return {
    success: true,
    statusCode: 200,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    },
    timestamp: new Date().toISOString()
  };
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function globalErrorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.isOperational ? err.message : 'An unexpected error occurred';

  if (process.env.NODE_ENV === 'development') {
    logger.error('Unhandled error', { error: err.message, stack: err.stack, path: req.path });
  }

  res.status(statusCode).json(errorResponse(message, statusCode, err.errors || undefined));
}

module.exports = {
  SeverityLevel,
  AgeTier,
  AGE_TIERS,
  calculateAgeTier,
  ageTierFromKey,
  CONSTANTS,
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  hashNID,
  AppError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  logger,
  successResponse,
  errorResponse,
  paginatedResponse,
  asyncHandler,
  globalErrorHandler
};
