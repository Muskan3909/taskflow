const router = require('express').Router({ mergeParams: true });
const pool = require('../db/pool');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /projects/:id/tasks
router.get('/', async (req, res) => {
  const { status, assignee } = req.query;
  try {
    let query = `
      SELECT t.id, t.title, t.description, t.status, t.priority,
             t.project_id, t.assignee_id, t.due_date, t.created_at, t.updated_at,
             u.id as u_id, u.name as u_name, u.email as u_email
      FROM tasks t
      LEFT JOIN users u ON u.id = t.assignee_id
      WHERE t.project_id = $1`;
    const args = [req.params.id];

    if (status) { args.push(status); query += ` AND t.status = $${args.length}`; }
    if (assignee) { args.push(assignee); query += ` AND t.assignee_id = $${args.length}`; }
    query += ' ORDER BY t.created_at ASC';

    const { rows } = await pool.query(query, args);
    const tasks = rows.map(t => ({
      id: t.id, title: t.title, description: t.description,
      status: t.status, priority: t.priority, project_id: t.project_id,
      assignee_id: t.assignee_id, due_date: t.due_date,
      created_at: t.created_at, updated_at: t.updated_at,
      assignee: t.u_id ? { id: t.u_id, name: t.u_name, email: t.u_email } : null,
    }));
    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

// POST /projects/:id/tasks
router.post('/', async (req, res) => {
  const { title, description, priority = 'medium', assignee_id, due_date } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ error: 'validation failed', fields: { title: 'is required' } });
  }
  try {
    const { rows: [t] } = await pool.query(
      `INSERT INTO tasks (title, description, priority, project_id, assignee_id, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title.trim(), description || null, priority, req.params.id, assignee_id || null, due_date || null]
    );
    res.status(201).json(t);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
