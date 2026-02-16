const express = require('express');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

router.get('/', authRequired, adminOnly, (_req, res) => {
  const users = db
    .prepare(
      `SELECT id, full_name AS fullName, email, phone, role, created_at AS createdAt
       FROM users
       ORDER BY created_at DESC`
    )
    .all();

  return res.json({ users });
});

router.patch('/:id/role', authRequired, adminOnly, (req, res) => {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'role faqat user yoki admin bo\'lishi kerak' });
  }

  const result = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, userId);

  if (!result.changes) {
    return res.status(404).json({ message: 'User topilmadi' });
  }

  const user = db
    .prepare('SELECT id, full_name AS fullName, email, phone, role, created_at AS createdAt FROM users WHERE id = ?')
    .get(userId);

  return res.json({ message: 'Role yangilandi', user });
});

module.exports = router;
