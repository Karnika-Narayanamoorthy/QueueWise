require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const healthRouter   = require('./routes/health');
const servicesRouter = require('./routes/services');
const reportsRouter  = require('./routes/reports');
const authRouter     = require('./routes/auth');

const app  = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/queuewise';

// ── Middleware ────────────────────────────────────────────────────────────────

// Allow requests from the Vite dev server and any same-origin production build
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow server-to-server requests (no Origin header) and listed origins
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    methods: ['GET', 'POST', 'DELETE'],
  })
);

app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────

app.use('/api/health',   healthRouter);
app.use('/api/services', servicesRouter);
app.use('/api/reports',  reportsRouter);
app.use('/api/auth',     authRouter);

// 404 handler for unknown API paths
app.use('/api', (req, res) => {
  res.status(404).json({ error: `No API route found for ${req.method} ${req.path}` });
});

// Global error handler (catches synchronous throws and next(err) calls)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[server] Unhandled error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// ── Database connection ───────────────────────────────────────────────────────

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`[server] MongoDB connected: ${MONGO_URI}`);
  } catch (err) {
    // Start the server even if MongoDB is unavailable so /api/health can respond
    console.error('[server] MongoDB connection failed:', err.message);
    console.warn('[server] Server starting without database — health endpoint will report db as disconnected');
  }

  app.listen(PORT, () => {
    console.log(`[server] QueueWise API listening on http://localhost:${PORT}`);
  });
}

// Reconnect on later disconnections (e.g. MongoDB restarts)
mongoose.connection.on('disconnected', () => {
  console.warn('[server] MongoDB disconnected');
});
mongoose.connection.on('reconnected', () => {
  console.log('[server] MongoDB reconnected');
});

startServer();
