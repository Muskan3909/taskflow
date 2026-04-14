const router = require('express').Router();
const pool = require('../db/pool');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /users — for assignee dropdowns
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY name'
    );
    res.json({ users: rows });
  } catch (err) {
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
