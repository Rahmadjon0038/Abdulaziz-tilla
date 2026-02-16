const express = require('express');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

router.get('/', (_req, res) => {
  const banners = db
    .prepare(
      `SELECT id, title, image_url AS imageUrl, link_url AS linkUrl, sort_order AS sortOrder,
              is_active AS isActive, created_at AS createdAt
       FROM banners
       WHERE is_active = 1
       ORDER BY sort_order ASC, created_at DESC`
    )
    .all();

  return res.json({ banners });
});

router.get('/admin/all', authRequired, adminOnly, (_req, res) => {
  const banners = db
    .prepare(
      `SELECT id, title, image_url AS imageUrl, link_url AS linkUrl, sort_order AS sortOrder,
              is_active AS isActive, created_at AS createdAt
       FROM banners
       ORDER BY sort_order ASC, created_at DESC`
    )
    .all();

  return res.json({ banners });
});

router.post('/', authRequired, adminOnly, (req, res) => {
  const { title, imageUrl, linkUrl, sortOrder = 0, isActive = 1 } = req.body;

  if (!title || !imageUrl) {
    return res.status(400).json({ message: 'title va imageUrl majburiy' });
  }

  const result = db
    .prepare(
      'INSERT INTO banners (title, image_url, link_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?)'
    )
    .run(title, imageUrl, linkUrl || null, Number(sortOrder || 0), isActive ? 1 : 0);

  const banner = db
    .prepare(
      `SELECT id, title, image_url AS imageUrl, link_url AS linkUrl, sort_order AS sortOrder,
              is_active AS isActive, created_at AS createdAt
       FROM banners WHERE id = ?`
    )
    .get(result.lastInsertRowid);

  return res.status(201).json({ banner });
});

router.put('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const { title, imageUrl, linkUrl, sortOrder = 0, isActive = 1 } = req.body;

  if (!title || !imageUrl) {
    return res.status(400).json({ message: 'title va imageUrl majburiy' });
  }

  const result = db
    .prepare(
      `UPDATE banners
       SET title = ?, image_url = ?, link_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`
    )
    .run(title, imageUrl, linkUrl || null, Number(sortOrder || 0), isActive ? 1 : 0, id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Banner topilmadi' });
  }

  const banner = db
    .prepare(
      `SELECT id, title, image_url AS imageUrl, link_url AS linkUrl, sort_order AS sortOrder,
              is_active AS isActive, created_at AS createdAt
       FROM banners WHERE id = ?`
    )
    .get(id);

  return res.json({ banner });
});

router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM banners WHERE id = ?').run(id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Banner topilmadi' });
  }

  return res.json({ message: 'Banner o\'chirildi' });
});

module.exports = router;
