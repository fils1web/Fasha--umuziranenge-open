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
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3007;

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

pool.on('error', (err) => logger.error('Notification DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS notification_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        parent_id UUID NOT NULL,
        notification_type VARCHAR(50) NOT NULL,
        channel VARCHAR(20) NOT NULL,
        title VARCHAR(300),
        body TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        status VARCHAR(20) DEFAULT 'sent',
        sent_at TIMESTAMPTZ DEFAULT NOW(),
        read_at TIMESTAMPTZ
      );
      CREATE TABLE IF NOT EXISTS notification_preferences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        parent_id UUID NOT NULL UNIQUE,
        daily_summary BOOLEAN DEFAULT TRUE,
        safety_alerts BOOLEAN DEFAULT TRUE,
        progress_updates BOOLEAN DEFAULT TRUE,
        checkin_reminders BOOLEAN DEFAULT TRUE,
        marketing BOOLEAN DEFAULT FALSE,
        sms_enabled BOOLEAN DEFAULT TRUE,
        push_enabled BOOLEAN DEFAULT TRUE,
        quiet_hours_start TIME DEFAULT '22:00',
        quiet_hours_end TIME DEFAULT '07:00',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS scheduled_notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        parent_id UUID NOT NULL,
        notification_type VARCHAR(50) NOT NULL,
        scheduled_for TIMESTAMPTZ NOT NULL,
        channel VARCHAR(20) NOT NULL,
        title VARCHAR(300),
        body TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_notifications_parent ON notification_history(parent_id, sent_at DESC);
    `);
    logger.info('Notification DB tables initialized');
  } finally {
    client.release();
  }
}

const SMSTemplateSchema = z.object({
  phone: z.string().min(10).max(20),
  message: z.string().min(1).max(500),
  type: z.enum(['safety_alert', 'daily_summary', 'otp', 'checkin_reminder', 'crisis_notification', 'general'])
});

const PushSchema = z.object({
  deviceToken: z.string().min(1),
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(500),
  data: z.object({}).passthrough().optional().nullable(),
  type: z.string().max(50).optional()
});

const ParentHistorySchema = z.object({
  parentId: z.string().uuid(),
  limit: z.number().int().min(1).max(100).optional().default(50),
  type: z.string().optional().nullable()
});

const CheckinScheduleSchema = z.object({
  parentId: z.string().uuid(),
  childId: z.string().uuid(),
  scheduledDate: z.string().min(1),
  reason: z.string().max(500).optional().nullable()
});

const SMS_TEMPLATES = {
  safety_alert: {
    title: 'Safety Alert',
    template: (child) => `Fasha Umuziranenge Safety Notice: We have identified a concern regarding ${child}'s account. Our support team is reviewing and will contact you. For immediate concerns, contact Rwanda Police CP Unit at 116.`
  },
  daily_summary: {
    title: 'Daily Summary',
    template: (data) => `Fasha Umuziranenge Daily Summary: ${data.childName} completed ${data.lessonsCompleted} lessons (${data.minutesLearned} min), earned ${data.xpEarned} XP, and has a ${data.streak}-day learning streak.`
  },
  otp: {
    title: 'Verification Code',
    template: (code) => `Your Fasha Umuziranenge verification code is: ${code}. Valid for 5 minutes. Do not share this code.`
  },
  checkin_reminder: {
    title: 'Wellness Check-in',
    template: (child) => `Hi Parent, it's time for ${child}'s weekly wellness check-in on Fasha Umuziranenge. Please help them complete it.`
  },
  crisis_notification: {
    title: 'Important Notice',
    template: (child) => `Fasha Umuziranenge: Our support team has identified a concern requiring attention regarding ${child}. A counselor will contact you within 24 hours. If urgent, call 116.`
  }
};

function simulateSendSMS(phone, message, type) {
  logger.info('Simulated SMS via Africa\'s Talking', {
    to: phone,
    type,
    messagePreview: message.substring(0, 80) + '...',
    timestamp: new Date().toISOString()
  });
  return { success: true, messageId: `SMS-${uuidv4()}`, cost: 0 };
}

function simulateSendPush(deviceToken, title, body, data) {
  logger.info('Simulated Push via FCM', {
    deviceToken: deviceToken.substring(0, 20) + '...',
    title,
    bodyPreview: body.substring(0, 80) + '...',
    timestamp: new Date().toISOString()
  });
  return { success: true, messageId: `PUSH-${uuidv4()}` };
}

app.post('/api/notifications/send/sms', asyncHandler(async (req, res) => {
  const data = SMSTemplateSchema.parse(req.body);

  let messageBody = data.message;
  if (data.type !== 'general' && SMS_TEMPLATES[data.type]) {
    const template = SMS_TEMPLATES[data.type];
    if (data.type === 'otp') {
      messageBody = template.template(data.message);
    }
  }

  if (data.type === 'crisis_notification' || data.type === 'safety_alert') {
    const calmPrefix = 'Fasha Umuziranenge: This is a service notification. ';
    if (!messageBody.startsWith(calmPrefix)) {
      messageBody = calmPrefix + messageBody;
    }
  }

  const result = simulateSendSMS(data.phone, messageBody, data.type);

  const parentResult = await pool.query('SELECT id FROM families WHERE phone = $1', [data.phone]);
  if (parentResult.rows.length > 0) {
    await pool.query(
      `INSERT INTO notification_history (parent_id, notification_type, channel, title, body, metadata)
       VALUES ($1, $2, 'sms', $3, $4, $5)`,
      [parentResult.rows[0].id, data.type, data.type === 'safety_alert' ? 'Safety Alert' : data.type, messageBody,
       JSON.stringify({ messageId: result.messageId, phone: data.phone })]
    );
  }

  res.json(successResponse({
    messageId: result.messageId,
    channel: 'sms',
    type: data.type,
    deliveredAt: new Date().toISOString()
  }, 'SMS sent'));
}));

app.post('/api/notifications/send/push', asyncHandler(async (req, res) => {
  const data = PushSchema.parse(req.body);

  const result = simulateSendPush(data.deviceToken, data.title, data.body, data.data);

  const parentId = req.user?.familyId || data.data?.parentId;
  if (parentId) {
    await pool.query(
      `INSERT INTO notification_history (parent_id, notification_type, channel, title, body, metadata)
       VALUES ($1, $2, 'push', $3, $4, $5)`,
      [parentId, data.type || 'general', data.title, data.body, JSON.stringify({ messageId: result.messageId, data: data.data || {} })]
    );
  }

  res.json(successResponse({
    messageId: result.messageId,
    channel: 'push',
    deliveredAt: new Date().toISOString()
  }, 'Push notification sent'));
}));

app.post('/api/notifications/parent/:parentId', asyncHandler(async (req, res) => {
  const { parentId } = req.params;
  const { limit: reqLimit, type } = req.query;

  const maxLimit = Math.min(parseInt(reqLimit) || 50, 100);

  let query = 'SELECT id, notification_type, channel, title, body, metadata, status, sent_at, read_at FROM notification_history WHERE parent_id = $1';
  const params = [parentId];

  if (type) {
    params.push(type);
    query += ` AND notification_type = $${params.length}`;
  }

  query += ' ORDER BY sent_at DESC LIMIT $' + (params.length + 1);
  params.push(maxLimit);

  const result = await pool.query(query, params);

  const unreadCount = await pool.query(
    'SELECT COUNT(*) as count FROM notification_history WHERE parent_id = $1 AND read_at IS NULL',
    [parentId]
  );

  const grouped = result.rows.reduce((acc, n) => {
    const date = n.sent_at.toISOString().split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(n);
    return acc;
  }, {});

  res.json(successResponse({
    notifications: result.rows,
    groupedByDate: grouped,
    total: result.rows.length,
    unreadCount: parseInt(unreadCount.rows[0].count)
  }, 'Notification history'));
}));

app.post('/api/notifications/schedule/checkin', asyncHandler(async (req, res) => {
  const data = CheckinScheduleSchema.parse(req.body);

  const scheduledFor = new Date(data.scheduledDate);

  await pool.query(
    `INSERT INTO scheduled_notifications (parent_id, notification_type, scheduled_for, channel, title, body, metadata)
     VALUES ($1, 'checkin_reminder', $2, 'sms', $3, $4, $5)`,
    [data.parentId, scheduledFor, 'Wellness Check-in Reminder',
     SMS_TEMPLATES.checkin_reminder.template(data.childId ? { nickname: 'your child' } : 'your child'),
     JSON.stringify({ childId: data.childId, reason: data.reason || 'weekly_checkin' })]
  );

  logger.info('Check-in reminder scheduled', { parentId: data.parentId, scheduledFor: data.scheduledDate });

  res.status(201).json(successResponse({
    parentId: data.parentId,
    scheduledFor: data.scheduledDate,
    notificationType: 'checkin_reminder'
  }, 'Check-in reminder scheduled', 201));
}));

app.post('/api/notifications/preferences/:parentId', asyncHandler(async (req, res) => {
  const { parentId } = req.params;
  const prefs = req.body;

  const allowedFields = ['daily_summary', 'safety_alerts', 'progress_updates', 'checkin_reminders', 'marketing', 'sms_enabled', 'push_enabled', 'quiet_hours_start', 'quiet_hours_end'];
  const updates = {};
  for (const [key, value] of Object.entries(prefs)) {
    if (allowedFields.includes(key)) {
      updates[key] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError('No valid preferences provided');
  }

  const setClauses = Object.keys(updates).map((key, i) => `${key.replace(/_([a-z])/g, (_, c) => c.toUpperCase())} = $${i + 2}`).join(', ');
  const values = Object.values(updates);

  await pool.query(
    `INSERT INTO notification_preferences (parent_id, ${Object.keys(updates).map(k => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())).join(', ')})
     VALUES ($1, ${values.map((_, i) => `$${i + 2}`).join(', ')})
     ON CONFLICT (parent_id) DO UPDATE SET ${setClauses}, updated_at = NOW()`,
    [parentId, ...values]
  );

  const result = await pool.query('SELECT * FROM notification_preferences WHERE parent_id = $1', [parentId]);

  res.json(successResponse(result.rows[0] || updates, 'Preferences updated'));
}));

app.get('/api/notifications/preferences/:parentId', asyncHandler(async (req, res) => {
  const { parentId } = req.params;

  const result = await pool.query('SELECT * FROM notification_preferences WHERE parent_id = $1', [parentId]);

  if (result.rows.length === 0) {
    return res.json(successResponse({
      parent_id: parentId,
      daily_summary: true,
      safety_alerts: true,
      progress_updates: true,
      checkin_reminders: true,
      marketing: false,
      sms_enabled: true,
      push_enabled: true,
      quiet_hours_start: '22:00',
      quiet_hours_end: '07:00'
    }, 'Default preferences'));
  }

  res.json(successResponse(result.rows[0], 'Preferences'));
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Notification Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Notification Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
