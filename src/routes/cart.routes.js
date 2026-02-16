const express = require('express');
const { db } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function getCartItems(userId) {
  return db
    .prepare(
      `SELECT g.id AS goldId, g.title, g.price_per_gram AS pricePerGram, g.weight, g.stock,
              c.quantity,
              (SELECT image_url FROM gold_images gi WHERE gi.gold_id = g.id ORDER BY gi.sort_order ASC, gi.id ASC LIMIT 1) AS coverImage,
              (g.price_per_gram * g.weight * c.quantity) AS lineTotal
       FROM cart_items c
       JOIN gold_listings g ON g.id = c.gold_id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(userId);
}

router.get('/', authRequired, (req, res) => {
  const items = getCartItems(req.user.id);
  const total = items.reduce((sum, i) => sum + Number(i.lineTotal || 0), 0);
  return res.json({ items, total });
});

router.post('/', authRequired, (req, res) => {
  const { goldId, quantity = 1 } = req.body;
  const qty = Number(quantity || 1);

  if (!goldId || qty < 1) {
    return res.status(400).json({ message: 'goldId va quantity(>=1) majburiy' });
  }

  const gold = db.prepare('SELECT id, stock FROM gold_listings WHERE id = ? LIMIT 1').get(Number(goldId));
  if (!gold) {
    return res.status(404).json({ message: 'Tilla topilmadi' });
  }

  const existing = db
    .prepare('SELECT quantity FROM cart_items WHERE user_id = ? AND gold_id = ? LIMIT 1')
    .get(req.user.id, Number(goldId));

  const newQty = existing ? existing.quantity + qty : qty;
  if (gold.stock >= 0 && newQty > gold.stock) {
    return res.status(400).json({ message: 'Stok yetarli emas' });
  }

  db.prepare(
    `INSERT INTO cart_items (user_id, gold_id, quantity)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id, gold_id)
     DO UPDATE SET quantity = excluded.quantity, updated_at = datetime('now')`
  ).run(req.user.id, Number(goldId), newQty);

  return res.json({ message: 'Savatchaga qo\'shildi' });
});

router.put('/:goldId', authRequired, (req, res) => {
  const goldId = Number(req.params.goldId);
  const qty = Number(req.body.quantity);

  if (!qty || qty < 1) {
    return res.status(400).json({ message: 'quantity(>=1) majburiy' });
  }

  const gold = db.prepare('SELECT stock FROM gold_listings WHERE id = ? LIMIT 1').get(goldId);
  if (!gold) {
    return res.status(404).json({ message: 'Tilla topilmadi' });
  }

  if (gold.stock >= 0 && qty > gold.stock) {
    return res.status(400).json({ message: 'Stok yetarli emas' });
  }

  const result = db
    .prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE user_id = ? AND gold_id = ?")
    .run(qty, req.user.id, goldId);

  if (!result.changes) {
    return res.status(404).json({ message: 'Savatchada bu mahsulot topilmadi' });
  }

  return res.json({ message: 'Savatcha yangilandi' });
});

router.delete('/:goldId', authRequired, (req, res) => {
  const goldId = Number(req.params.goldId);
  db.prepare('DELETE FROM cart_items WHERE user_id = ? AND gold_id = ?').run(req.user.id, goldId);
  return res.json({ message: 'Savatchadan olib tashlandi' });
});

router.delete('/', authRequired, (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
  return res.json({ message: 'Savatcha tozalandi' });
});

module.exports = router;
