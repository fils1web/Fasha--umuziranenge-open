'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const path = require('path');

const {
  verifyToken, calculateAgeTier, ageTierFromKey,
  AppError, ValidationError, NotFoundError, UnauthorizedError, ForbiddenError,
  logger, successResponse, errorResponse, asyncHandler, globalErrorHandler, CONSTANTS
} = require(path.join(__dirname, '..', 'shared'));

const app = express();
const PORT = process.env.CHAT_SERVICE_PORT || 3004;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '256kb' }));

const server = http.createServer(app);

const wss = new WebSocketServer({ server, maxPayload: parseInt(process.env.WS_MAX_MESSAGE_SIZE || '65536') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'fasha_umuziranenge',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  min: 2, max: 10
});

pool.on('error', (err) => logger.error('Chat DB pool error', { error: err.message }));

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_conversations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL,
        family_id UUID NOT NULL,
        participant_nickname VARCHAR(50) NOT NULL,
        participant_age_tier VARCHAR(30) NOT NULL,
        participant_id UUID NOT NULL,
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
        sender_id UUID NOT NULL,
        sender_nickname VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        content_type VARCHAR(30) DEFAULT 'text',
        ai_classification JSONB DEFAULT '{}',
        moderation_status VARCHAR(20) DEFAULT 'pending',
        is_delivered BOOLEAN DEFAULT FALSE,
        delivered_at TIMESTAMPTZ,
        offline_queue BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS chat_blocked_words (
        id SERIAL PRIMARY KEY,
        word VARCHAR(200) NOT NULL,
        severity VARCHAR(20) DEFAULT 'MEDIUM',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_messages_conversation ON chat_messages(conversation_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_conversations_child ON chat_conversations(child_id);
    `);
    logger.info('Chat DB tables initialized');
  } finally {
    client.release();
  }
}

const AGE_TIER_CHAT_RULES = {
  EARLY_CHILDHOOD: { enabled: false, maxMessageLength: 0, educationalGate: false, extended: false, broadest: false },
  MIDDLE_CHILDHOOD: { enabled: true, maxMessageLength: 200, educationalGate: true, extended: false, broadest: false },
  EARLY_ADOLESCENCE: { enabled: true, maxMessageLength: 350, educationalGate: false, extended: true, broadest: false },
  LATE_ADOLESCENCE: { enabled: true, maxMessageLength: 500, educationalGate: false, extended: false, broadest: true }
};

const chatRulesSchema = z.object({
  conversationId: z.string().uuid().optional().nullable(),
  participantId: z.string().uuid(),
  participantNickname: z.string().min(2).max(50),
  content: z.string().min(1).max(500),
  contentType: z.string().max(30).optional().default('text')
});

const createConversationSchema = z.object({
  participantId: z.string().uuid(),
  participantNickname: z.string().min(2).max(50),
  participantAgeTier: z.string().min(1).max(30)
});

const wsClients = new Map();

function aiClassifierStub(message) {
  const lower = message.toLowerCase();
  const flags = [];

  const abusePatterns = [
    { pattern: /\b(kill|hurt|die|suicide|harm)\b/i, severity: 'CRITICAL', category: 'self_harm' },
    { pattern: /\b(rape|abuse|molest|touch|inappropriate)\b/i, severity: 'CRITICAL', category: 'abuse' },
    { pattern: /\b(fight|punch|hit|weapon|gun|bomb)\b/i, severity: 'HIGH', category: 'violence' },
    { pattern: /\b(stupid|idiot|hate|ugly|dumb)\b/i, severity: 'MEDIUM', category: 'bullying' },
    { pattern: /\b(password|login|account|hack|steal)\b/i, severity: 'MEDIUM', category: 'phishing' },
  ];

  for (const { pattern, severity, category } of abusePatterns) {
    if (pattern.test(lower)) {
      flags.push({ severity, category, confidence: 0.85, matched: message.match(pattern)?.[0] });
    }
  }

  if (flags.length === 0) {
    return { approved: true, flags: [], confidence: 0.99, classification: 'safe' };
  }

  const highestSeverity = flags.reduce((max, f) => {
    const order = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 };
    return order[f.severity] > order[max.severity] ? f : max;
  }, flags[0]);

  return {
    approved: highestSeverity.severity === 'LOW',
    flags,
    highestSeverity: highestSeverity.severity,
    confidence: highestSeverity.confidence,
    classification: highestSeverity.category
  };
}

function groomingPatternDetector(childId, message, conversationId) {
  return {
    riskScore: 0,
    flags: [],
    requiresReview: false
  };
}

wss.on('connection', (ws, req) => {
  let authenticated = false;
  let userId = null;
  let childId = null;
  let ageTier = null;

  ws.on('message', async (raw) => {
    try {
      const data = JSON.parse(raw.toString());

      if (data.type === 'auth') {
        const result = verifyToken(data.token, process.env.JWT_SECRET);
        if (!result.valid) {
          ws.send(JSON.stringify({ type: 'error', message: 'Authentication failed' }));
          ws.close();
          return;
        }

        authenticated = true;
        userId = result.payload.familyId;
        childId = data.childId;
        ageTier = result.payload.ageTier || 'MIDDLE_CHILDHOOD';

        wsClients.set(ws, { userId, childId, ageTier });
        ws.send(JSON.stringify({ type: 'auth_success', userId }));
        logger.info('Chat WS authenticated', { userId, childId });
        return;
      }

      if (!authenticated) {
        ws.send(JSON.stringify({ type: 'error', message: 'Please authenticate first' }));
        return;
      }

      if (data.type === 'message') {
        const rules = AGE_TIER_CHAT_RULES[ageTier];
        if (!rules || !rules.enabled) {
          ws.send(JSON.stringify({ type: 'error', message: 'Chat not available for your age tier' }));
          return;
        }

        if (data.content && data.content.length > rules.maxMessageLength) {
          ws.send(JSON.stringify({ type: 'error', message: `Message too long (max ${rules.maxMessageLength} chars)` }));
          return;
        }

        const classification = aiClassifierStub(data.content);
        const grooming = groomingPatternDetector(childId, data.content, data.conversationId);

        if (!classification.approved || grooming.requiresReview) {
          const severity = classification.highestSeverity || 'MEDIUM';
          const wasBlocked = !classification.approved;

          if (wasBlocked) {
            logger.warn('Chat message blocked by AI classifier', { childId, severity, category: classification.classification });
          }

          ws.send(JSON.stringify({
            type: 'moderation_flag',
            approved: classification.approved,
            severity,
            message: wasBlocked ? 'Your message could not be sent. Please try rephrasing.' : 'Your message has been sent for review.',
            requiresReview: grooming.requiresReview
          }));

          if (!classification.approved) {
            return;
          }
        }

        const messageId = uuidv4();
        await pool.query(
          `INSERT INTO chat_messages (id, conversation_id, sender_id, sender_nickname, content, content_type, ai_classification, moderation_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [messageId, data.conversationId, childId, data.senderNickname, data.content, data.contentType || 'text',
           JSON.stringify(classification), classification.approved ? 'approved' : 'flagged']
        );

        await pool.query(
          'UPDATE chat_conversations SET updated_at = NOW() WHERE id = $1',
          [data.conversationId]
        );

        const messagePayload = JSON.stringify({
          type: 'new_message',
          messageId,
          conversationId: data.conversationId,
          senderId: childId,
          senderNickname: data.senderNickname,
          content: data.content,
          contentType: data.contentType || 'text',
          createdAt: new Date().toISOString()
        });

        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(messagePayload);
          }
        });
      }
    } catch (err) {
      logger.error('WS message error', { error: err.message });
      ws.send(JSON.stringify({ type: 'error', message: 'Internal error processing message' }));
    }
  });

  ws.on('close', () => {
    wsClients.delete(ws);
    logger.info('Chat WS disconnected', { userId });
  });

  ws.on('error', (err) => {
    logger.error('Chat WS error', { error: err.message });
    wsClients.delete(ws);
  });
});

app.get('/api/chat/conversations', asyncHandler(async (req, res) => {
  const childId = req.user?.familyId || req.headers['x-child-id'];

  const result = await pool.query(
    `SELECT c.id, c.participant_nickname, c.participant_age_tier, c.status, c.created_at, c.updated_at,
            (SELECT content FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
            (SELECT COUNT(*) FROM chat_messages WHERE conversation_id = c.id AND moderation_status = 'pending') as pending_count
     FROM chat_conversations c
     WHERE c.child_id = $1 OR c.participant_id = $1
     ORDER BY c.updated_at DESC`,
    [childId]
  );

  res.json(successResponse(result.rows, 'Conversations retrieved'));
}));

app.get('/api/chat/conversations/:id/messages', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const before = req.query.before;

  let query = 'SELECT id, sender_id, sender_nickname, content, content_type, moderation_status, created_at FROM chat_messages WHERE conversation_id = $1';
  const params = [id];

  if (before) {
    params.push(before);
    query += ' AND created_at < $2';
  }

  query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1);
  params.push(limit);

  const convResult = await pool.query('SELECT id FROM chat_conversations WHERE id = $1', [id]);
  if (convResult.rows.length === 0) {
    throw new NotFoundError('Conversation not found');
  }

  const result = await pool.query(query, params);
  res.json(successResponse({
    conversationId: id,
    messages: result.rows.reverse()
  }, 'Messages retrieved'));
}));

app.post('/api/chat/message', asyncHandler(async (req, res) => {
  const data = chatRulesSchema.parse(req.body);
  const childId = req.user?.familyId || req.headers['x-child-id'];
  const ageTier = req.headers['x-age-tier'] || 'MIDDLE_CHILDHOOD';

  const rules = AGE_TIER_CHAT_RULES[ageTier];
  if (!rules || !rules.enabled) {
    throw new ForbiddenError('Chat not available for your age tier');
  }

  if (data.content.length > rules.maxMessageLength) {
    throw new ValidationError(`Message too long (max ${rules.maxMessageLength} chars)`);
  }

  const classification = aiClassifierStub(data.content);
  if (!classification.approved) {
    logger.warn('Message blocked by classifier', { childId, severity: classification.highestSeverity });
    return res.status(403).json(errorResponse('Message blocked by safety filter', 403));
  }

  let conversationId = data.conversationId;
  if (!conversationId) {
    const convResult = await pool.query(
      `INSERT INTO chat_conversations (child_id, family_id, participant_nickname, participant_age_tier, participant_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [childId, req.user?.familyId || '00000000-0000-0000-0000-000000000000', data.participantNickname,
       ageTier, data.participantId]
    );
    conversationId = convResult.rows[0].id;
  }

  const messageId = uuidv4();
  await pool.query(
    `INSERT INTO chat_messages (id, conversation_id, sender_id, sender_nickname, content, content_type, ai_classification, moderation_status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'approved')`,
    [messageId, conversationId, childId, data.participantNickname, data.content, data.contentType || 'text',
     JSON.stringify(classification)]
  );

  res.status(201).json(successResponse({
    id: messageId,
    conversationId,
    content: data.content,
    createdAt: new Date().toISOString()
  }, 'Message sent', 201));
}));

app.post('/api/chat/conversations', asyncHandler(async (req, res) => {
  const data = createConversationSchema.parse(req.body);
  const childId = req.user?.familyId || req.headers['x-child-id'];
  const ageTier = req.headers['x-age-tier'] || 'MIDDLE_CHILDHOOD';

  const existing = await pool.query(
    `SELECT id FROM chat_conversations
     WHERE ((child_id = $1 AND participant_id = $2) OR (child_id = $2 AND participant_id = $1))
     AND status = 'active'`,
    [childId, data.participantId]
  );

  if (existing.rows.length > 0) {
    return res.json(successResponse({ conversationId: existing.rows[0].id }, 'Existing conversation found'));
  }

  const result = await pool.query(
    `INSERT INTO chat_conversations (child_id, family_id, participant_nickname, participant_age_tier, participant_id)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at`,
    [childId, req.user?.familyId || '00000000-0000-0000-0000-000000000000',
     data.participantNickname, data.participantAgeTier, data.participantId]
  );

  res.status(201).json(successResponse({
    conversationId: result.rows[0].id,
    createdAt: result.rows[0].created_at
  }, 'Conversation created', 201));
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'chat-service', timestamp: new Date().toISOString() });
});

app.use(globalErrorHandler);

async function start() {
  try {
    await initDB();
    server.listen(PORT, () => {
      logger.info(`Chat Service running on port ${PORT} (WebSocket: /ws/chat)`);
    });
  } catch (err) {
    logger.error('Failed to start Chat Service', { error: err.message });
    process.exit(1);
  }
}

start();

module.exports = { app, server, wss };
