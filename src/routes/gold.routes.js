const express = require('express');
const { db } = require('../db');
const { authRequired, optionalAuth } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

function getGoldImgUrl(goldId) {
  const row = db
    .prepare(
      `SELECT image_url AS imgUrl
       FROM gold_images
       WHERE gold_id = ?
       ORDER BY sort_order ASC, id ASC
       LIMIT 1`
    )
    .get(goldId);

  return row ? row.imgUrl : null;
}

router.get('/', optionalAuth, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT g.id, g.title, g.description, g.price_per_gram AS pricePerGram,
              g.weight, g.category, g.stock, g.is_active AS isActive,
              g.created_at AS createdAt, g.updated_at AS updatedAt,
              (SELECT image_url FROM gold_images gi WHERE gi.gold_id = g.id ORDER BY gi.sort_order ASC, gi.id ASC LIMIT 1) AS imgUrl
       FROM gold_listings g
       ORDER BY g.created_at DESC`
    )
    .all();

  const favoriteStmt = _req.user
    ? db.prepare('SELECT id FROM favorites WHERE user_id = ? AND gold_id = ? LIMIT 1')
    : null;

  const items = rows.map((row) => {
    const isFavorite = favoriteStmt ? !!favoriteStmt.get(_req.user.id, row.id) : false;
    return {
      ...row,
      isFavorite
    };
  });

  return res.json(items);
});

router.post('/', authRequired, adminOnly, (req, res) => {
  const { title, description, pricePerGram, weight, category, stock = 0, isActive = 1, imgUrl } = req.body;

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

    if (imgUrl) {
      db.prepare('INSERT INTO gold_images (gold_id, image_url, sort_order) VALUES (?, ?, ?)')
        .run(goldId, imgUrl, 0);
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

  return res.status(201).json({ gold: { ...created, imgUrl: getGoldImgUrl(goldId) } });
});

router.put('/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const { title, description, pricePerGram, weight, category, stock = 0, isActive = 1, imgUrl } = req.body;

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

    if (imgUrl !== undefined) {
      db.prepare('DELETE FROM gold_images WHERE gold_id = ?').run(id);
      if (imgUrl) {
        db.prepare('INSERT INTO gold_images (gold_id, image_url, sort_order) VALUES (?, ?, ?)')
          .run(id, imgUrl, 0);
      }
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

  return res.json({ gold: { ...updatedGold, imgUrl: getGoldImgUrl(id) } });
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
