'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const http = require('http');
const { createProxyMiddleware } = require('./proxy');
const { verifyToken, logger, errorResponse } = require('../shared');

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'X-Child-Id'],
  credentials: true
}));
app.use(compression());
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', {
  stream: { write: (msg) => logger.http(msg.trim()) }
}));
app.use(express.json({ limit: '1mb' }));

const jwtExemptPaths = [
  '/api/auth/register',
  '/api/auth/verify-otp',
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/recover',
  '/health'
];

function jwtMiddleware(req, res, next) {
  const isExempt = jwtExemptPaths.some(p => req.path.startsWith(p) && req.path.split('/').length === p.split('/').length);
  if (isExempt || req.path === '/health') {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(errorResponse('Missing or invalid authorization header', 401));
  }

  const token = authHeader.split(' ')[1];
  const result = verifyToken(token, process.env.JWT_SECRET);
  if (!result.valid) {
    return res.status(401).json(errorResponse('Invalid or expired token', 401));
  }

  req.user = result.payload;
  next();
}

app.use(jwtMiddleware);

const serviceRoutes = [
  { path: '/api/auth', target: `http://localhost:${process.env.AUTH_SERVICE_PORT || 3001}` },
  { path: '/api/content', target: `http://localhost:${process.env.CONTENT_SERVICE_PORT || 3002}` },
  { path: '/api/progress', target: `http://localhost:${process.env.PROGRESS_SERVICE_PORT || 3003}` },
  { path: '/api/chat', target: `http://localhost:${process.env.CHAT_SERVICE_PORT || 3004}` },
  { path: '/api/rewards', target: `http://localhost:${process.env.REWARD_SERVICE_PORT || 3005}` },
  { path: '/api/moderation', target: `http://localhost:${process.env.MODERATION_SERVICE_PORT || 3006}` },
  { path: '/api/notifications', target: `http://localhost:${process.env.NOTIFICATION_SERVICE_PORT || 3007}` }
];

serviceRoutes.forEach(route => {
  app.use(route.path, createProxyMiddleware(route.target));
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use((err, req, res, _next) => {
  logger.error('Gateway error', { error: err.message, path: req.path });
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json(errorResponse(
    err.isOperational ? err.message : 'Internal gateway error',
    statusCode
  ));
});

const server = http.createServer(app);

server.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection in gateway', { error: reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception in gateway', { error: err.message, stack: err.stack });
  process.exit(1);
});

module.exports = { app, server };
