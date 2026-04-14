require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./pool');

async function seed() {
  const client = await pool.connect();
  try {
    const hash = await bcrypt.hash('password123', 12);

    await client.query(`
      INSERT INTO users (id, name, email, password_hash)
      VALUES
        ('00000000-0000-0000-0000-000000000001', 'Jane Doe',    'test@example.com', $1),
        ('00000000-0000-0000-0000-000000000002', 'John Smith',  'john@example.com', $1),
        ('00000000-0000-0000-0000-000000000003', 'Alice Rao',   'alice@example.com', $1)
      ON CONFLICT (email) DO NOTHING
    `, [hash]);

    await client.query(`
      INSERT INTO projects (id, name, description, owner_id)
      VALUES
        ('00000000-0000-0000-0000-000000000010', 'Website Redesign',
         'Q2 marketing overhaul and brand refresh',
         '00000000-0000-0000-0000-000000000001'),
        ('00000000-0000-0000-0000-000000000011', 'Mobile App v2',
         'Flutter iOS and Android release',
         '00000000-0000-0000-0000-000000000001'),
        ('00000000-0000-0000-0000-000000000012', 'Backend API',
         'Node.js REST API with JWT auth',
         '00000000-0000-0000-0000-000000000001')
      ON CONFLICT (id) DO NOTHING
    `);

    await client.query(`
      INSERT INTO tasks (id, title, status, priority, project_id, assignee_id, due_date)
      VALUES
        ('00000000-0000-0000-0000-000000000020','Design homepage layout','done','high',
         '00000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000001','2026-04-10'),
        ('00000000-0000-0000-0000-000000000021','Implement mobile navigation','in_progress','medium',
         '00000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000002','2026-04-18'),
        ('00000000-0000-0000-0000-000000000022','Performance audit','todo','low',
         '00000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000003','2026-04-25'),
        ('00000000-0000-0000-0000-000000000023','FCM push notifications','in_progress','high',
         '00000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000001','2026-04-15'),
        ('00000000-0000-0000-0000-000000000024','Biometric auth integration','todo','medium',
         '00000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000002','2026-04-22'),
        ('00000000-0000-0000-0000-000000000025','Write migration scripts','done','high',
         '00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000001','2026-04-08'),
        ('00000000-0000-0000-0000-000000000026','JWT middleware','done','high',
         '00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000001','2026-04-09'),
        ('00000000-0000-0000-0000-000000000027','Integration tests for auth','in_progress','medium',
         '00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000003','2026-04-20')
      ON CONFLICT (id) DO NOTHING
    `);

    console.log('Seed complete.');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
