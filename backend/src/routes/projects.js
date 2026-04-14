const router = require('express').Router();
const pool = require('../db/pool');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /projects
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT DISTINCT p.id, p.name, p.description, p.owner_id, p.created_at
       FROM projects p
       LEFT JOIN tasks t ON t.project_id = p.id
       WHERE p.owner_id = $1 OR t.assignee_id = $1
       ORDER BY p.created_at DESC`,
      [req.userId]
    );
    res.json({ projects: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// POST /projects
router.post('/', async (req, res) => {
  const { name, description } = req.body;
  if (!name?.trim()) {
    return res.status(400).json({ error: 'validation failed', fields: { name: 'is required' } });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO projects (name, description, owner_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name.trim(), description || null, req.userId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// GET /projects/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows: [project] } = await pool.query(
      `SELECT id, name, description, owner_id, created_at
       FROM projects WHERE id = $1`,
      [req.params.id]
    );
    if (!project) return res.status(404).json({ error: 'not found' });

    const { rows: tasks } = await pool.query(
      `SELECT t.id, t.title, t.description, t.status, t.priority,
              t.project_id, t.assignee_id, t.due_date, t.created_at, t.updated_at,
              u.id as u_id, u.name as u_name, u.email as u_email
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assignee_id
       WHERE t.project_id = $1
       ORDER BY t.created_at ASC`,
      [req.params.id]
    );

    project.tasks = tasks.map(t => ({
      id: t.id, title: t.title, description: t.description,
      status: t.status, priority: t.priority, project_id: t.project_id,
      assignee_id: t.assignee_id, due_date: t.due_date,
      created_at: t.created_at, updated_at: t.updated_at,
      assignee: t.u_id ? { id: t.u_id, name: t.u_name, email: t.u_email } : null,
    }));

    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// PATCH /projects/:id
router.patch('/:id', async (req, res) => {
  try {
    const { rows: [p] } = await pool.query(
      'SELECT owner_id FROM projects WHERE id = $1', [req.params.id]
    );
    if (!p) return res.status(404).json({ error: 'not found' });
    if (p.owner_id !== req.userId) return res.status(403).json({ error: 'forbidden' });

    const { name, description } = req.body;
    const { rows: [updated] } = await pool.query(
      `UPDATE projects SET
         name        = COALESCE($1, name),
         description = COALESCE($2, description)
       WHERE id = $3 RETURNING *`,
      [name || null, description !== undefined ? description : null, req.params.id]
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// DELETE /projects/:id
router.delete('/:id', async (req, res) => {
  try {
    const { rows: [p] } = await pool.query(
      'SELECT owner_id FROM projects WHERE id = $1', [req.params.id]
    );
    if (!p) return res.status(404).json({ error: 'not found' });
    if (p.owner_id !== req.userId) return res.status(403).json({ error: 'forbidden' });

    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// GET /projects/:id/stats
router.get('/:id/stats', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT status, COUNT(*)::int as count FROM tasks
       WHERE project_id = $1 GROUP BY status`,
      [req.params.id]
    );
    const byStatus = { todo: 0, in_progress: 0, done: 0 };
    let total = 0;
    rows.forEach(r => { byStatus[r.status] = r.count; total += r.count; });
    res.json({ total, by_status: byStatus });
  } catch (err) {
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
