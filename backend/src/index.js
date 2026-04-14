require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db/pool');
const logger = require('./middleware/logger');

const authRoutes       = require('./routes/auth');
const projectRoutes    = require('./routes/projects');
const taskRoutes       = require('./routes/tasks');
const taskActionsRoutes = require('./routes/taskActions');
const userRoutes       = require('./routes/users');

const app = express();
const PORT = process.env.API_PORT || 8080;

// ── Middleware ──────────────────────────────────────────
app.use(cors({ origin: '*', methods: ['GET','POST','PATCH','PUT','DELETE','OPTIONS'] }));
app.use(express.json());
app.use(logger);

// ── Health ──────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ── Routes ──────────────────────────────────────────────
app.use('/auth',                  authRoutes);
app.use('/projects',              projectRoutes);
app.use('/projects/:id/tasks',    taskRoutes);
app.use('/tasks',                 taskActionsRoutes);
app.use('/users',                 userRoutes);

// ── 404 ────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'not found' }));

// ── Error handler ───────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

// ── Start ───────────────────────────────────────────────
async function start() {
  // Wait for DB
  for (let i = 0; i < 10; i++) {
    try { await pool.query('SELECT 1'); break; }
    catch { await new Promise(r => setTimeout(r, (i + 1) * 1000)); }
  }

  // Run migrations
  const { execSync } = require('child_process');
  try {
    execSync('node src/db/migrate.js', { stdio: 'inherit' });
    execSync('node src/db/seed.js', { stdio: 'inherit' });
  } catch (e) {
    console.warn('Migration/seed warning:', e.message);
  }

  const server = app.listen(PORT, () => {
    console.log(JSON.stringify({ level: 'info', msg: `TaskFlow API running`, port: PORT }));
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down...');
    server.close(() => { pool.end(); process.exit(0); });
  });
  process.on('SIGINT', () => {
    server.close(() => { pool.end(); process.exit(0); });
  });
}

start();
