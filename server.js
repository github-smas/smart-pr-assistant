// ============================================================
// server.js — Express production server for ProcureAI
// ============================================================
'use strict';

require('dotenv').config();

const express    = require('express');
const helmet     = require('helmet');
const cors       = require('cors');
const morgan     = require('morgan');
const compression= require('compression');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3500;
const ENV  = process.env.NODE_ENV || 'development';

// ── Security & Middleware ────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'", "'unsafe-inline'", 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'],
      styleSrc:    ["'self'", "'unsafe-inline'", 'fonts.googleapis.com', 'cdnjs.cloudflare.com'],
      fontSrc:     ["'self'", 'fonts.gstatic.com', 'cdnjs.cloudflare.com'],
      imgSrc:      ["'self'", 'data:', 'blob:'],
      connectSrc:  ["'self'"],
    }
  }
}));

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : '*',
  methods: ['GET', 'HEAD'],
}));

app.use(compression());
app.use(morgan(ENV === 'production' ? 'combined' : 'dev'));

// ── Static Files ─────────────────────────────────────────
const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR, {
  maxAge: ENV === 'production' ? '7d' : 0,
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    // JS modules need correct MIME type
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    }
  }
}));

// ── Health Check ─────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status:    'ok',
    service:   'smart-pr-assistant',
    version:   process.env.npm_package_version || '1.0.0',
    env:       ENV,
    timestamp: new Date().toISOString(),
    uptime:    process.uptime().toFixed(2) + 's'
  });
});

// ── API: Requisition Submit (stub — wire to ERP/DB) ───────
app.use(express.json({ limit: '1mb' }));

app.post('/api/requisitions', (req, res) => {
  const body = req.body;
  if (!body || !body.itemId || !body.quantity || !body.department) {
    return res.status(400).json({ error: 'Missing required fields: itemId, quantity, department' });
  }
  // Stub: In production, persist to DB / call ERP API here
  const reqId = 'REQ-' + Date.now();
  console.log(`[API] New requisition received: ${reqId}`, body);
  res.status(201).json({
    success: true,
    requisitionId: reqId,
    status: 'pending',
    submittedAt: new Date().toISOString(),
    message: 'Requisition submitted successfully and pending approval.'
  });
});

app.get('/api/requisitions/:id', (req, res) => {
  // Stub — return mock status
  res.json({
    id: req.params.id,
    status: 'pending',
    updatedAt: new Date().toISOString()
  });
});

// ── Catch-all: Serve index.html (SPA fallback) ───────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// ── Error Handler ─────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.stack || err.message);
  res.status(err.status || 500).json({
    error: ENV === 'production' ? 'Internal server error' : err.message
  });
});

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║      ProcureAI — Smart PR Assistant          ║
║  Server running on http://localhost:${PORT}     ║
║  Environment: ${ENV.padEnd(30)} ║
╚══════════════════════════════════════════════╝
  `);
});

module.exports = app;
