// Routes des événements : /api/events
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { clean, orNull, isDate, isTime, toId } = require('../validate');

const router = express.Router();
const CATEGORIES = ['culturel', 'academique', 'social', 'sportif'];

const PUBLIC_COLUMNS = `id, title_fr, title_en, description_fr, description_en,
  location, event_date, event_time, category,
  (SELECT p.file FROM photos p WHERE p.event_id = events.id ORDER BY p.created_at ASC LIMIT 1) AS cover_photo,
  (SELECT COUNT(*) FROM photos p WHERE p.event_id = events.id) AS photo_count`;

// GET /api/events?when=upcoming|past  (public)
router.get('/', async (req, res, next) => {
  try {
    let sql = `SELECT ${PUBLIC_COLUMNS} FROM events`;
    if (req.query.when === 'upcoming') {
      sql += ' WHERE event_date >= CURDATE() ORDER BY event_date ASC, event_time ASC';
    } else if (req.query.when === 'past') {
      sql += ' WHERE event_date < CURDATE() ORDER BY event_date DESC';
    } else {
      sql += ' ORDER BY event_date DESC';
    }
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id  (public)
router.get('/:id', async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const [rows] = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM events WHERE id = ?`, [id]);
    if (!rows[0]) return res.status(404).json({ error: 'Événement introuvable' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

function readEvent(body) {
  const data = {
    title_fr: clean(body.title_fr, 200),
    title_en: clean(body.title_en, 200),
    description_fr: orNull(body.description_fr, 5000),
    description_en: orNull(body.description_en, 5000),
    location: orNull(body.location, 200),
    event_date: clean(body.event_date, 10),
    event_time: orNull(body.event_time, 8),
    category: clean(body.category, 20)
  };
  const errors = [];
  if (!data.title_fr) errors.push('Titre (FR) requis');
  if (!data.title_en) errors.push('Titre (EN) requis');
  if (!isDate(data.event_date)) errors.push('Date invalide (AAAA-MM-JJ)');
  if (data.event_time && !isTime(data.event_time)) errors.push('Heure invalide (HH:MM)');
  if (!CATEGORIES.includes(data.category)) errors.push('Catégorie invalide');
  return { data, errors };
}

// POST /api/events  (admin)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { data, errors } = readEvent(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join(' · ') });
    const [result] = await db.query(
      `INSERT INTO events (title_fr, title_en, description_fr, description_en, location,
        event_date, event_time, category, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.title_fr, data.title_en, data.description_fr, data.description_en, data.location,
        data.event_date, data.event_time, data.category, req.user.id]
    );
    res.status(201).json({ id: result.insertId, ...data });
  } catch (err) {
    next(err);
  }
});

// PUT /api/events/:id  (admin)
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const { data, errors } = readEvent(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join(' · ') });
    const [result] = await db.query(
      `UPDATE events SET title_fr = ?, title_en = ?, description_fr = ?, description_en = ?,
        location = ?, event_date = ?, event_time = ?, category = ?
       WHERE id = ?`,
      [data.title_fr, data.title_en, data.description_fr, data.description_en, data.location,
        data.event_date, data.event_time, data.category, id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Événement introuvable' });
    res.json({ id, ...data });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/events/:id  (admin)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const [result] = await db.query('DELETE FROM events WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Événement introuvable' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
