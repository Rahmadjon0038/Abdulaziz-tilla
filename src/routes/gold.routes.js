const express = require('express');
const { db } = require('../db');
const { authRequired, optionalAuth } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

function getGoldImages(goldId) {
  return db
    .prepare(
      `SELECT id, image_url AS imageUrl, sort_order AS sortOrder
       FROM gold_images
       WHERE gold_id = ?
       ORDER BY sort_order ASC, id ASC`
    )
    .all(goldId);
}

router.get('/', (_req, res) => {
  const page = Math.max(Number(_req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(_req.query.limit || 10), 1), 100);
  const offset = (page - 1) * limit;

  const allowedSortBy = ['created_at', 'price_per_gram'];
  const sortBy = allowedSortBy.includes(_req.query.sortBy) ? _req.query.sortBy : 'created_at';
  const order = String(_req.query.order || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const where = ['g.is_active = 1'];
  const params = [];

  if (_req.query.search) {
    where.push('(g.title LIKE ? OR g.description LIKE ?)');
    params.push(`%${_req.query.search}%`, `%${_req.query.search}%`);
  }

  if (_req.query.category) {
    where.push('g.category = ?');
    params.push(_req.query.category);
  }

  if (_req.query.minPrice) {
    where.push('g.price_per_gram >= ?');
    params.push(Number(_req.query.minPrice));
  }

  if (_req.query.maxPrice) {
    where.push('g.price_per_gram <= ?');
    params.push(Number(_req.query.maxPrice));
  }

  const whereSql = `WHERE ${where.join(' AND ')}`;

  const total = db
    .prepare(`SELECT COUNT(*) AS count FROM gold_listings g ${whereSql}`)
    .get(...params).count;

  const rows = db
    .prepare(
      `SELECT g.id, g.title, g.description, g.price_per_gram AS pricePerGram,
              g.weight, g.category, g.stock, g.created_at AS createdAt, g.updated_at AS updatedAt,
              (SELECT image_url FROM gold_images gi WHERE gi.gold_id = g.id ORDER BY gi.sort_order ASC, gi.id ASC LIMIT 1) AS coverImage
       FROM gold_listings g
       ${whereSql}
       ORDER BY g.${sortBy} ${order}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    items: rows
  });
});

router.get('/:id', optionalAuth, (req, res) => {
  const id = Number(req.params.id);
  const gold = db
    .prepare(
      `SELECT id, title, description, price_per_gram AS pricePerGram, weight, category,
              stock, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt
       FROM gold_listings
       WHERE id = ?`
    )
    .get(id);

  if (!gold) {
    return res.status(404).json({ message: 'Tilla e\'lon topilmadi' });
  }

  const images = getGoldImages(id);

  let isFavorite = false;
  if (req.user) {
    const favorite = db
      .prepare('SELECT id FROM favorites WHERE user_id = ? AND gold_id = ? LIMIT 1')
      .get(req.user.id, id);
    isFavorite = !!favorite;
  }

  return res.json({ gold: { ...gold, images, isFavorite } });
});

router.post('/', authRequired, adminOnly, (req, res) => {
  const { title, description, pricePerGram, weight, category, stock = 0, isActive = 1, images = [] } = req.body;

  if (!title || pricePerGram == null || weight == null) {
    return res.status(400).json({ message: 'title, pricePerGram, weight majburiy' });
  }

  const tx = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO gold_listings
         (title, description, price_per_gram, weight, category, stock, is_active, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(title, description || null, Number(pricePerGram), Number(weight), category || null, Number(stock || 0), isActive ? 1 : 0, req.user.id);

    const goldId = result.lastInsertRowid;

    if (Array.isArray(images) && images.length) {
      const stmt = db.prepare('INSERT INTO gold_images (gold_id, image_url, sort_order) VALUES (?, ?, ?)');
      images.forEach((img, index) => {
        const url = typeof img === 'string' ? img : img.imageUrl;
        const sort = typeof img === 'string' ? index : Number(img.sortOrder || index);
        if (url) stmt.run(goldId, url, sort);
      });
    }

    return goldId;
  });

  const goldId = tx();
  const created = db
    .prepare(
      `SELECT id, title, description, price_per_gram AS pricePerGram, weight, category,
              stock, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt
       FROM gold_listings WHERE id = ?`
    )
    .get(goldId);

  return res.status(201).json({ gold: { ...created, images: getGoldImages(goldId) } });
});

router.put('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const { title, description, pricePerGram, weight, category, stock = 0, isActive = 1, images } = req.body;

  if (!title || pricePerGram == null || weight == null) {
    return res.status(400).json({ message: 'title, pricePerGram, weight majburiy' });
  }

  const tx = db.transaction(() => {
    const updated = db
      .prepare(
        `UPDATE gold_listings
         SET title = ?, description = ?, price_per_gram = ?, weight = ?, category = ?,
             stock = ?, is_active = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(title, description || null, Number(pricePerGram), Number(weight), category || null, Number(stock || 0), isActive ? 1 : 0, id);

    if (!updated.changes) return false;

    if (Array.isArray(images)) {
      db.prepare('DELETE FROM gold_images WHERE gold_id = ?').run(id);
      const stmt = db.prepare('INSERT INTO gold_images (gold_id, image_url, sort_order) VALUES (?, ?, ?)');
      images.forEach((img, index) => {
        const url = typeof img === 'string' ? img : img.imageUrl;
        const sort = typeof img === 'string' ? index : Number(img.sortOrder || index);
        if (url) stmt.run(id, url, sort);
      });
    }

    return true;
  });

  const ok = tx();
  if (!ok) {
    return res.status(404).json({ message: 'Tilla e\'lon topilmadi' });
  }

  const updatedGold = db
    .prepare(
      `SELECT id, title, description, price_per_gram AS pricePerGram, weight, category,
              stock, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt
       FROM gold_listings WHERE id = ?`
    )
    .get(id);

  return res.json({ gold: { ...updatedGold, images: getGoldImages(id) } });
});

router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM gold_listings WHERE id = ?').run(id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Tilla e\'lon topilmadi' });
  }

  return res.json({ message: 'Tilla e\'loni o\'chirildi' });
});

module.exports = router;
