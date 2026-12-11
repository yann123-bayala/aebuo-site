// Routes de la galerie : /api/photos
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { upload, removeUpload } = require('../upload');
const { clean, orNull, toId } = require('../validate');

const router = express.Router();
const ALBUMS = ['evenements', 'culture', 'bureau'];

// GET /api/photos?album=culture  (public)
router.get('/', async (req, res, next) => {
  try {
    const params = [];
    let sql = `SELECT p.id, p.file, p.album, p.caption, p.event_id, p.created_at,
                 e.title_fr AS event_title_fr, e.title_en AS event_title_en
               FROM photos p LEFT JOIN events e ON e.id = p.event_id`;
    // Filtres facultatifs : ?album=culture et/ou ?event_id=3
    const where = [];
    if (ALBUMS.includes(req.query.album)) {
      where.push('p.album = ?');
      params.push(req.query.album);
    }
    const eventId = toId(req.query.event_id);
    if (eventId) {
      where.push('p.event_id = ?');
      params.push(eventId);
    }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY p.created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/photos  (admin, multipart : champ "file" obligatoire)
router.post('/', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Choisissez une image' });
    const album = clean(req.body.album, 20);
    if (!ALBUMS.includes(album)) {
      removeUpload(req.file.filename);
      return res.status(400).json({ error: 'Album invalide' });
    }
    const caption = orNull(req.body.caption, 255);
    const eventId = toId(req.body.event_id);
    const [result] = await db.query(
      'INSERT INTO photos (file, album, caption, event_id, uploaded_by) VALUES (?, ?, ?, ?, ?)',
      [req.file.filename, album, caption, eventId, req.user.id]
    );
    res.status(201).json({ id: result.insertId, file: req.file.filename, album, caption, event_id: eventId });
  } catch (err) {
    if (req.file) removeUpload(req.file.filename);
    next(err);
  }
});

// DELETE /api/photos/:id  (admin)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const [rows] = await db.query('SELECT file FROM photos WHERE id = ?', [id]);
    if (!rows[0]) return res.status(404).json({ error: 'Photo introuvable' });
    await db.query('DELETE FROM photos WHERE id = ?', [id]);
    removeUpload(rows[0].file);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
