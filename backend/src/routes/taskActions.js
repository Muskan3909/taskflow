const router = require('express').Router();
const pool = require('../db/pool');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// PATCH /tasks/:id
router.patch('/:id', async (req, res) => {
  try {
    const { rows: [exists] } = await pool.query(
      'SELECT id FROM tasks WHERE id = $1', [req.params.id]
    );
    if (!exists) return res.status(404).json({ error: 'not found' });

    const { title, description, status, priority, assignee_id, due_date } = req.body;

    const VALID_STATUS = ['todo', 'in_progress', 'done'];
    const VALID_PRIORITY = ['low', 'medium', 'high'];
    if (status && !VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: 'validation failed', fields: { status: 'invalid value' } });
    }
    if (priority && !VALID_PRIORITY.includes(priority)) {
      return res.status(400).json({ error: 'validation failed', fields: { priority: 'invalid value' } });
    }

    const { rows: [updated] } = await pool.query(
      `UPDATE tasks SET
         title       = COALESCE($1, title),
         description = COALESCE($2, description),
         status      = COALESCE($3, status),
         priority    = COALESCE($4, priority),
         assignee_id = COALESCE($5, assignee_id),
         due_date    = COALESCE($6, due_date)
       WHERE id = $7
       RETURNING *`,
      [
        title || null,
        description !== undefined ? description : null,
        status || null,
        priority || null,
        assignee_id !== undefined ? (assignee_id || null) : null,
        due_date !== undefined ? (due_date || null) : null,
        req.params.id,
      ]
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// DELETE /tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM tasks WHERE id = $1', [req.params.id]
    );
    if (!rowCount) return res.status(404).json({ error: 'not found' });
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
