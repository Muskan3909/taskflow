const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { JWT_SECRET } = require('../middleware/auth');

// POST /auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const fields = {};
  if (!name?.trim()) fields.name = 'is required';
  if (!email?.includes('@')) fields.email = 'is invalid';
  if (!password || password.length < 8) fields.password = 'must be at least 8 characters';
  if (Object.keys(fields).length) {
    return res.status(400).json({ error: 'validation failed', fields });
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), email.toLowerCase().trim(), hash]
    );
    const user = rows[0];
    const token = jwt.sign({ user_id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    return res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'validation failed', fields: { email: 'already in use' } });
    }
    console.error(err);
    return res.status(500).json({ error: 'internal server error' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'validation failed', fields: { email: 'is required', password: 'is required' } });
  }

  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1`,
      [email.toLowerCase().trim()]
    );
    if (!rows.length) return res.status(401).json({ error: 'invalid credentials' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'invalid credentials' });

    const token = jwt.sign({ user_id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    const { password_hash, ...safeUser } = user;
    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
