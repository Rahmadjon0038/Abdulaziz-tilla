const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');
const { signToken } = require('../utils/token');

const router = express.Router();

router.post('/register', (req, res) => {
  const { fullName, email, phone, password } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'fullName, email, password majburiy' });
  }

  const userExists = db
    .prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
    .get(email.trim().toLowerCase());

  if (userExists) {
    return res.status(409).json({ message: 'Bu email allaqachon mavjud' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)')
    .run(fullName.trim(), email.trim().toLowerCase(), phone || null, passwordHash);

  const user = db
    .prepare('SELECT id, full_name AS fullName, email, phone, role, created_at AS createdAt FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  const token = signToken({ id: user.id, email: user.email, role: user.role });

  return res.status(201).json({ user, token });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'email va password majburiy' });
  }

  const user = db
    .prepare('SELECT id, full_name AS fullName, email, phone, role, password_hash FROM users WHERE email = ? LIMIT 1')
    .get(email.trim().toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ message: 'Login yoki parol xato' });
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  const { password_hash: _removed, ...safeUser } = user;
  return res.json({ user: safeUser, token });
});

router.get('/me', authRequired, (req, res) => {
  const user = db
    .prepare('SELECT id, full_name AS fullName, email, phone, role, created_at AS createdAt FROM users WHERE id = ? LIMIT 1')
    .get(req.user.id);

  return res.json({ user });
});

module.exports = router;
