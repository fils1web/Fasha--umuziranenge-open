'use strict';

const http = require('http');
const https = require('https');
const url = require('url');
const { logger } = require('../shared');

function createProxyMiddleware(targetBase) {
  const targetUrl = url.parse(targetBase);
  const isSecure = targetUrl.protocol === 'https:';

  return (req, res, next) => {
    const targetPath = req.originalUrl || req.url;
    const target = url.parse(targetBase);
    const path = targetPath;

    const options = {
      hostname: target.hostname,
      port: target.port || (isSecure ? 443 : 80),
      path: path,
      method: req.method,
      headers: {
        ...req.headers,
        'X-Forwarded-For': req.ip || req.connection.remoteAddress,
        'X-Forwarded-Host': req.headers.host,
        'X-Forwarded-Proto': req.protocol || 'http'
      },
      timeout: 30000
    };

    const proxyReq = (isSecure ? https : http).request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    });

    proxyReq.on('error', (err) => {
      logger.error(`Proxy error to ${targetBase}${path}`, { error: err.message });
      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          statusCode: 502,
          message: 'Upstream service unavailable',
          timestamp: new Date().toISOString()
        });
      }
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
      if (!res.headersSent) {
        res.status(504).json({
          success: false,
          statusCode: 504,
          message: 'Upstream service timeout',
          timestamp: new Date().toISOString()
        });
      }
    });

    if (req.body && Object.keys(req.body).length > 0) {
      const body = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(body));
      proxyReq.write(body);
    }

    proxyReq.end();
  };
}

module.exports = { createProxyMiddleware };
