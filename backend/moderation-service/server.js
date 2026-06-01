'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const axios = require('axios');
const path = require('path');

const {
  SeverityLevel, calculateAgeTier, ageTierFromKey,
  AppError, ValidationError, NotFoundError, UnauthorizedError, ForbiddenError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.MODERATION_SERVICE_PORT || 3006;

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

pool.on('error', (err) => logger.error('Moderation DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS moderation_queue (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        content_type VARCHAR(50) NOT NULL,
        content_id UUID NOT NULL,
        content_text TEXT,
        source VARCHAR(50) NOT NULL,
        severity VARCHAR(20) NOT NULL DEFAULT 'LOW',
        confidence FLOAT DEFAULT 0,
        ai_classification JSONB DEFAULT '{}',
        status VARCHAR(20) DEFAULT 'pending',
        assigned_moderator VARCHAR(100),
        sla_deadline TIMESTAMPTZ,
        review_notes TEXT,
        outcome VARCHAR(50),
        escalation_tier INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS moderation_incidents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        queue_id UUID REFERENCES moderation_queue(id),
        incident_type VARCHAR(50) NOT NULL,
        severity VARCHAR(20) NOT NULL,
        description TEXT,
        reporter_id VARCHAR(100),
        mandatory_report BOOLEAN DEFAULT FALSE,
        report_filed_at TIMESTAMPTZ,
        escalation_history JSONB DEFAULT '[]',
        status VARCHAR(20) DEFAULT 'open',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        resolved_at TIMESTAMPTZ
      );
      CREATE TABLE IF NOT EXISTS moderation_flags (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        queue_id UUID REFERENCES moderation_queue(id),
        flag_type VARCHAR(50) NOT NULL,
        flagged_by VARCHAR(100) NOT NULL,
        reason TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mandatory_reports (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        incident_id UUID NOT NULL REFERENCES moderation_incidents(id),
        report_type VARCHAR(50) NOT NULL,
        authority VARCHAR(200) NOT NULL,
        report_data JSONB NOT NULL,
        filed_by VARCHAR(100) NOT NULL,
        filed_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS moderator_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        moderator_id VARCHAR(100) NOT NULL,
        session_start TIMESTAMPTZ NOT NULL,
        session_end TIMESTAMPTZ,
        total_reviews INT DEFAULT 0,
        critical_minutes INT DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS checkin_schedule (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        incident_id UUID NOT NULL REFERENCES moderation_incidents(id),
        scheduled_date TIMESTAMPTZ NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_queue_status ON moderation_queue(status, severity, sla_deadline);
      CREATE INDEX IF NOT EXISTS idx_incidents_severity ON moderation_incidents(severity, created_at);
    `);
    logger.info('Moderation DB tables initialized');
  } finally {
    client.release();
  }
}

const SLA_TIMEFRAMES = {
  LOW: { review_hours: 48, label: '48 hours' },
  MEDIUM: { review_hours: 8, label: '8 hours' },
  HIGH: { review_hours: 2, label: '2 hours' },
  CRITICAL: { review_minutes: 5, label: '5 minutes' }
};

class AIClassifierStub {
  async classify(text) {
    const lower = text.toLowerCase();

    const patterns = [
      { category: 'self_harm', severity: 'CRITICAL', keywords: ['suicide', 'kill myself', 'end my life', 'want to die', 'hurt myself', 'self-harm', 'self harm'], weight: 1.0 },
      { category: 'abuse_disclosure', severity: 'CRITICAL', keywords: ['touched me', 'abused me', 'hurt me at home', 'beaten', 'molested'], weight: 1.0 },
      { category: 'sexual_content', severity: 'CRITICAL', keywords: ['sexual', 'porn', 'naked', 'sext'], weight: 0.95 },
      { category: 'violence', severity: 'HIGH', keywords: ['kill', 'murder', 'bomb', 'weapon', 'fight', 'punch', 'hit', 'gun'], weight: 0.9 },
      { category: 'bullying', severity: 'MEDIUM', keywords: ['stupid', 'idiot', 'hate you', 'ugly', 'dumb', 'loser'], weight: 0.85 },
      { category: 'harassment', severity: 'MEDIUM', keywords: ['harass', 'creepy', 'stalk'], weight: 0.8 },
      { category: 'phishing', severity: 'MEDIUM', keywords: ['password', 'login', 'credit card', 'bank', 'account number'], weight: 0.85 },
      { category: 'misinformation', severity: 'LOW', keywords: ['fake news', 'conspiracy'], weight: 0.7 },
      { category: 'inappropriate_language', severity: 'LOW', keywords: ['crap', 'damn', 'hell', 'jerk'], weight: 0.75 },
    ];

    let highest = { category: 'safe', severity: 'LOW', confidence: 0.99, flags: [] };
    const flags = [];

    for (const pattern of patterns) {
      for (const kw of pattern.keywords) {
        if (lower.includes(kw)) {
          const flag = { category: pattern.category, severity: pattern.severity, confidence: pattern.weight, keyword: kw };
          flags.push(flag);

          const order = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 };
          if (order[pattern.severity] > order[highest.severity]) {
            highest = { category: pattern.category, severity: pattern.severity, confidence: pattern.weight, flags };
          }
          break;
        }
      }
    }

    return {
      flags,
      severity: highest.severity,
      confidence: highest.confidence,
      category: highest.category,
      isSafe: flags.length === 0,
      requiresHumanReview: highest.severity !== 'LOW'
    };
  }

  async checkPhotoDNA(imageBuffer) {
    return { match: false, hash: null, confidence: 0 };
  }

  async detectGrooming(messages) {
    const riskScore = 0;
    const flags = [];
    if (messages.length >= 10) {
      const ageDiffRequests = messages.filter(m =>
        /\b(how old|age|years old)\b/i.test(m.content)
      );
      if (ageDiffRequests.length >= 3) {
        flags.push({ type: 'AGE_INQUIRY_FREQUENCY', riskScore: 0.3 });
      }
    }
    return { riskScore: Math.min(1, flags.reduce((s, f) => s + f.riskScore, 0)), flags, requiresReview: flags.length > 0 };
  }
}

const classifier = new AIClassifierStub();

const classifySchema = z.object({
  text: z.string().min(1).max(10000),
  context: z.object({}).passthrough().optional().nullable()
});

const reviewSchema = z.object({
  decision: z.enum(['approved', 'rejected', 'escalated']),
  notes: z.string().max(2000).optional().nullable(),
  moderatorId: z.string().min(1)
});

const flagSchema = z.object({
  contentId: z.string().uuid(),
  contentType: z.string().min(1).max(50),
  reason: z.string().min(1).max(2000),
  flaggedBy: z.string().min(1)
});

const mandatoryReportSchema = z.object({
  incidentId: z.string().uuid(),
  reportType: z.enum(['child_abuse', 'criminal_threat', 'self_harm_imminent', 'grooming']),
  authority: z.string().default('Rwanda Police CP Unit'),
  filedBy: z.string().min(1)
});

function calculateSLADeadline(severity) {
  const sla = SLA_TIMEFRAMES[severity] || SLA_TIMEFRAMES.LOW;
  const now = new Date();
  if (sla.review_minutes) {
    return new Date(now.getTime() + sla.review_minutes * 60000);
  }
  return new Date(now.getTime() + (sla.review_hours || 48) * 3600000);
}

app.post('/api/moderation/classify', asyncHandler(async (req, res) => {
  const data = classifySchema.parse(req.body);

  const result = await classifier.classify(data.text);

  const queueId = uuidv4();
  const slaDeadline = calculateSLADeadline(result.severity);

  await pool.query(
    `INSERT INTO moderation_queue (id, content_type, content_text, source, severity, confidence, ai_classification, status, sla_deadline)
     VALUES ($1, 'text', $2, $3, $4, $5, $6, $7, $8)`,
    [queueId, data.text.substring(0, 1000), data.context?.source || 'api', result.severity, result.confidence,
     JSON.stringify(result), result.isSafe ? 'approved' : 'pending', slaDeadline]
  );

  if (result.severity === 'CRITICAL') {
    const incidentId = uuidv4();
    await pool.query(
      `INSERT INTO moderation_incidents (id, queue_id, incident_type, severity, description, status, mandatory_report)
       VALUES ($1, $2, $3, $4, $5, 'open', TRUE)`,
      [incidentId, queueId, result.category, result.severity, `Critical ${result.category} detected automatically`]
    );

    logger.warn('CRITICAL content classified - mandatory reporting triggered', { queueId, incidentId, category: result.category });
  }

  logger.info('Content classified', { queueId, severity: result.severity, category: result.category });

  res.json(successResponse({
    queueId,
    severity: result.severity,
    confidence: result.confidence,
    category: result.category,
    isSafe: result.isSafe,
    requiresHumanReview: result.requiresHumanReview,
    slaDeadline: slaDeadline.toISOString(),
    requiresMandatoryReport: result.severity === 'CRITICAL'
  }, 'Content classified'));
}));

app.get('/api/moderation/queue', asyncHandler(async (req, res) => {
  const { severity, status, limit } = req.query;
  const maxLimit = Math.min(parseInt(limit) || 50, 200);

  let query = 'SELECT * FROM moderation_queue WHERE 1=1';
  const params = [];

  if (severity) {
    params.push(severity.toUpperCase());
    query += ` AND severity = $${params.length}`;
  }
  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  } else {
    query += " AND status IN ('pending', 'in_review')";
  }

  query += ' ORDER BY sla_deadline ASC, severity DESC LIMIT $' + (params.length + 1);
  params.push(maxLimit);

  const result = await pool.query(query, params);
  const totalPending = await pool.query("SELECT COUNT(*) as count FROM moderation_queue WHERE status = 'pending'");

  const slaBreached = result.rows.filter(r => new Date(r.sla_deadline) < new Date()).length;

  res.json(successResponse({
    queue: result.rows,
    totalPending: parseInt(totalPending.rows[0].count),
    slaBreached,
    moderatorExposureLimitHours: parseInt(process.env.MODERATOR_MAX_HOURS || '4')
  }, 'Moderation queue'));
}));

app.post('/api/moderation/review/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = reviewSchema.parse(req.body);

  const queueItem = await pool.query('SELECT * FROM moderation_queue WHERE id = $1', [id]);
  if (queueItem.rows.length === 0) {
    throw new NotFoundError('Queue item not found');
  }

  await pool.query(
    'UPDATE moderation_queue SET status = $2, reviewed_at = NOW(), assigned_moderator = $3, review_notes = $4, outcome = $5, updated_at = NOW() WHERE id = $1',
    [id, data.decision === 'escalated' ? 'escalated' : 'reviewed', data.moderatorId, data.notes || null, data.decision]
  );

  if (data.decision === 'escalated' || data.decision === 'rejected') {
    const incidentId = uuidv4();
    await pool.query(
      `INSERT INTO moderation_incidents (id, queue_id, incident_type, severity, description, status, escalation_history)
       VALUES ($1, $2, 'human_review_rejected', $3, $4, 'open', $5)`,
      [incidentId, id, queueItem.rows[0].severity,
       `Human review: ${data.decision}. ${data.notes || ''}`,
       JSON.stringify([{ action: data.decision, moderator: data.moderatorId, timestamp: new Date().toISOString() }])]
    );

    if (queueItem.rows[0].severity === 'CRITICAL' || queueItem.rows[0].severity === 'HIGH') {
      await pool.query(
        'UPDATE moderation_incidents SET mandatory_report = TRUE WHERE id = $1',
        [incidentId]
      );
    }
  }

  logger.info('Moderation review completed', { queueId: id, decision: data.decision, moderator: data.moderatorId });

  res.json(successResponse({ queueId: id, decision: data.decision }, 'Review recorded'));
}));

app.post('/api/moderation/escalate/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { escalatedBy, reason } = req.body;

  if (!escalatedBy) throw new ValidationError('escalatedBy is required');

  const queueItem = await pool.query('SELECT * FROM moderation_queue WHERE id = $1', [id]);
  if (queueItem.rows.length === 0) {
    throw new NotFoundError('Queue item not found');
  }

  const item = queueItem.rows[0];
  const severityOrder = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const currentIndex = severityOrder.indexOf(item.severity);
  const newSeverity = currentIndex < severityOrder.length - 1 ? severityOrder[currentIndex + 1] : item.severity;

  const newSla = calculateSLADeadline(newSeverity);

  await pool.query(
    'UPDATE moderation_queue SET severity = $2, escalation_tier = escalation_tier + 1, sla_deadline = $3, updated_at = NOW() WHERE id = $1',
    [id, newSeverity, newSla]
  );

  await pool.query(
    `UPDATE moderation_incidents SET escalation_history = escalation_history || $2::jsonb WHERE queue_id = $1`,
    [id, JSON.stringify([{ action: 'escalate', from: item.severity, to: newSeverity, by: escalatedBy, reason: reason || '', timestamp: new Date().toISOString() }])]
  );

  logger.warn('Content escalated', { queueId: id, from: item.severity, to: newSeverity, by: escalatedBy });

  res.json(successResponse({ queueId: id, previousSeverity: item.severity, newSeverity, slaDeadline: newSla }, 'Escalated'));
}));

app.get('/api/moderation/incidents', asyncHandler(async (req, res) => {
  const { severity, status, limit } = req.query;
  const maxLimit = Math.min(parseInt(limit) || 50, 200);

  let query = 'SELECT * FROM moderation_incidents WHERE 1=1';
  const params = [];

  if (severity) {
    params.push(severity.toUpperCase());
    query += ` AND severity = $${params.length}`;
  }
  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }

  query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1);
  params.push(maxLimit);

  const result = await pool.query(query, params);

  const summary = await pool.query(`
    SELECT severity, COUNT(*) as count FROM moderation_incidents
    WHERE created_at > NOW() - INTERVAL '30 days'
    GROUP BY severity
  `);

  res.json(successResponse({
    incidents: result.rows,
    summary: summary.rows,
    total30Days: summary.rows.reduce((s, r) => s + parseInt(r.count), 0)
  }, 'Incidents'));
}));

app.post('/api/moderation/report/mandatory', asyncHandler(async (req, res) => {
  const data = mandatoryReportSchema.parse(req.body);

  const incident = await pool.query('SELECT * FROM moderation_incidents WHERE id = $1', [data.incidentId]);
  if (incident.rows.length === 0) {
    throw new NotFoundError('Incident not found');
  }

  const reportData = {
    incidentId: data.incidentId,
    reportType: data.reportType,
    incidentDetails: incident.rows[0],
    reportedAt: new Date().toISOString(),
    platform: 'Fasha Umuziranenge',
    legalBasis: 'Rwanda Law No 54/2011 relating to the rights and protection of the child',
    authorityNotified: data.authority
  };

  const reportId = uuidv4();
  await pool.query(
    `INSERT INTO mandatory_reports (id, incident_id, report_type, authority, report_data, filed_by)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [reportId, data.incidentId, data.reportType, data.authority, JSON.stringify(reportData), data.filedBy]
  );

  await pool.query(
    'UPDATE moderation_incidents SET mandatory_report = TRUE, report_filed_at = NOW() WHERE id = $1',
    [data.incidentId]
  );

  logger.warn('Mandatory report filed', { incidentId: data.incidentId, reportType: data.reportType, authority: data.authority });

  res.status(201).json(successResponse({
    reportId,
    incidentId: data.incidentId,
    reportType: data.reportType,
    authority: data.authority,
    filedAt: new Date().toISOString(),
    legalBasis: 'Rwanda Law No 54/2011'
  }, 'Mandatory report filed', 201));
}));

app.post('/api/moderation/checkin/:incidentId', asyncHandler(async (req, res) => {
  const { incidentId } = req.params;
  const { scheduledDate, notes } = req.body;

  if (!scheduledDate) throw new ValidationError('scheduledDate is required');

  const incident = await pool.query('SELECT id FROM moderation_incidents WHERE id = $1', [incidentId]);
  if (incident.rows.length === 0) {
    throw new NotFoundError('Incident not found');
  }

  await pool.query(
    'INSERT INTO checkin_schedule (incident_id, scheduled_date, notes) VALUES ($1, $2, $3)',
    [incidentId, new Date(scheduledDate), notes || null]
  );

  res.status(201).json(successResponse({
    incidentId,
    scheduledDate,
    createdAt: new Date().toISOString()
  }, 'Follow-up check-in scheduled', 201));
}));

app.get('/api/moderation/analytics', asyncHandler(async (req, res) => {
  const totalClassified = await pool.query('SELECT COUNT(*) as count FROM moderation_queue');
  const bySeverity = await pool.query('SELECT severity, COUNT(*) as count FROM moderation_queue GROUP BY severity');
  const byStatus = await pool.query('SELECT status, COUNT(*) as count FROM moderation_queue GROUP BY status');
  const avgResponseTime = await pool.query(`
    SELECT AVG(EXTRACT(EPOCH FROM (reviewed_at - created_at))/3600) as avg_hours
    FROM moderation_queue WHERE reviewed_at IS NOT NULL
  `);
  const incidentSummary = await pool.query(`
    SELECT severity, COUNT(*) as count FROM moderation_incidents
    WHERE created_at > NOW() - INTERVAL '7 days'
    GROUP BY severity
  `);
  const mandatoryReports = await pool.query('SELECT COUNT(*) as count FROM mandatory_reports');
  const slaCompliance = await pool.query(`
    SELECT COUNT(*) as total,
           SUM(CASE WHEN reviewed_at <= sla_deadline THEN 1 ELSE 0 END) as within_sla
    FROM moderation_queue WHERE reviewed_at IS NOT NULL
  `);

  res.json(successResponse({
    totalClassified: parseInt(totalClassified.rows[0].count),
    bySeverity: bySeverity.rows,
    byStatus: byStatus.rows,
    avgResponseHours: avgResponseTime.rows[0]?.avg_hours ? Math.round(parseFloat(avgResponseTime.rows[0].avg_hours) * 100) / 100 : 0,
    weeklyIncidents: incidentSummary.rows,
    totalMandatoryReports: parseInt(mandatoryReports.rows[0].count),
    slaCompliance: slaCompliance.rows[0]?.total > 0
      ? Math.round((parseInt(slaCompliance.rows[0].within_sla) / parseInt(slaCompliance.rows[0].total)) * 100)
      : 100
  }, 'Moderation analytics'));
}));

app.post('/api/moderation/content/flag', asyncHandler(async (req, res) => {
  const data = flagSchema.parse(req.body);

  const queueId = uuidv4();
  await pool.query(
    `INSERT INTO moderation_queue (id, content_type, content_id, source, severity, status)
     VALUES ($1, $2, $3, 'user_flag', 'MEDIUM', 'pending')`,
    [queueId, data.contentType, data.contentId]
  );

  await pool.query(
    'INSERT INTO moderation_flags (queue_id, flag_type, flagged_by, reason) VALUES ($1, $2, $3, $4)',
    [queueId, 'user_report', data.flaggedBy, data.reason]
  );

  logger.info('Content flagged by user', { queueId, contentType: data.contentType, flaggedBy: data.flaggedBy });

  res.status(201).json(successResponse({ queueId }, 'Content flagged for review', 201));
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'moderation-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      logger.info(`Moderation Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start Moderation Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app };
