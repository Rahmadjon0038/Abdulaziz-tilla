const express = require('express');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, (req, res) => {
  const items = db
    .prepare(
      `SELECT g.id, g.title, g.price_per_gram AS pricePerGram, g.weight, g.category,
              (SELECT image_url FROM gold_images gi WHERE gi.gold_id = g.id ORDER BY gi.sort_order ASC, gi.id ASC LIMIT 1) AS coverImage,
              f.created_at AS addedAt
       FROM favorites f
       JOIN gold_listings g ON g.id = f.gold_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`
    )
    .all(req.user.id);

  return res.json({ items });
});

router.post('/:goldId', authRequired, (req, res) => {
  const goldId = Number(req.params.goldId);

  const exists = db.prepare('SELECT id FROM gold_listings WHERE id = ? LIMIT 1').get(goldId);
  if (!exists) {
    return res.status(404).json({ message: 'Tilla topilmadi' });
  }

  db.prepare('INSERT OR IGNORE INTO favorites (user_id, gold_id) VALUES (?, ?)').run(req.user.id, goldId);

  return res.json({ message: 'Sevimlilarga qo\'shildi' });
});

router.delete('/:goldId', authRequired, (req, res) => {
  const goldId = Number(req.params.goldId);
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND gold_id = ?').run(req.user.id, goldId);

  return res.json({ message: 'Sevimlilardan olib tashlandi' });
});

module.exports = router;
