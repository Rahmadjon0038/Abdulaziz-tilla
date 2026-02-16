const express = require('express');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

router.get('/', (_req, res) => {
  const items = db
    .prepare(
      `SELECT n.id, n.title, n.content, n.image_url AS imageUrl,
              n.created_at AS createdAt, n.updated_at AS updatedAt,
              u.full_name AS authorName
       FROM news n
       LEFT JOIN users u ON u.id = n.created_by
       ORDER BY n.created_at DESC`
    )
    .all();

  return res.json({ news: items });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = db
    .prepare(
      `SELECT n.id, n.title, n.content, n.image_url AS imageUrl,
              n.created_at AS createdAt, n.updated_at AS updatedAt,
              u.full_name AS authorName
       FROM news n
       LEFT JOIN users u ON u.id = n.created_by
       WHERE n.id = ?`
    )
    .get(id);

  if (!item) {
    return res.status(404).json({ message: 'Yangilik topilmadi' });
  }

  return res.json({ news: item });
});

router.post('/', authRequired, adminOnly, (req, res) => {
  const { title, content, imageUrl } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'title va content majburiy' });
  }

  const result = db
    .prepare('INSERT INTO news (title, content, image_url, created_by) VALUES (?, ?, ?, ?)')
    .run(title, content, imageUrl || null, req.user.id);

  const item = db
    .prepare(
      `SELECT id, title, content, image_url AS imageUrl,
              created_at AS createdAt, updated_at AS updatedAt
       FROM news WHERE id = ?`
    )
    .get(result.lastInsertRowid);

  return res.status(201).json({ news: item });
});

router.put('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const { title, content, imageUrl } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'title va content majburiy' });
  }

  const result = db
    .prepare(
      `UPDATE news
       SET title = ?, content = ?, image_url = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(title, content, imageUrl || null, id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Yangilik topilmadi' });
  }

  const item = db
    .prepare(
      `SELECT id, title, content, image_url AS imageUrl,
              created_at AS createdAt, updated_at AS updatedAt
       FROM news WHERE id = ?`
    )
    .get(id);

  return res.json({ news: item });
});

router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM news WHERE id = ?').run(id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Yangilik topilmadi' });
  }

  return res.json({ message: 'Yangilik o\'chirildi' });
});

module.exports = router;
