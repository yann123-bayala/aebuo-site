// Routes des membres du bureau : /api/members
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { upload, removeUpload } = require('../upload');
const { clean, orNull, toId } = require('../validate');

const router = express.Router();

// GET /api/members  (public — sans le numéro étudiant)
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, role_fr, role_en, photo FROM members ORDER BY display_order ASC, id ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/members/admin  (admin — avec le numéro étudiant)
router.get('/admin', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, user_id, name, role_fr, role_en, student_number, photo, display_order
       FROM members ORDER BY display_order ASC, id ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

function readMember(body) {
  const data = {
    name: clean(body.name, 150),
    role_fr: clean(body.role_fr, 150),
    role_en: clean(body.role_en, 150),
    student_number: orNull(body.student_number, 20),
    display_order: Number.parseInt(body.display_order, 10) || 0
  };
  const errors = [];
  if (!data.name) errors.push('Nom requis');
  if (!data.role_fr || !data.role_en) errors.push('Rôle FR et EN requis');
  if (data.student_number && !/^\d{1,20}$/.test(data.student_number)) {
    errors.push('Le numéro étudiant ne contient que des chiffres');
  }
  return { data, errors };
}

// POST /api/members  (admin, multipart avec champ "photo" optionnel)
router.post('/', requireAuth, upload.single('photo'), async (req, res, next) => {
  try {
    const { data, errors } = readMember(req.body);
    if (errors.length) {
      if (req.file) removeUpload(req.file.filename);
      return res.status(400).json({ error: errors.join(' · ') });
    }
    const photo = req.file ? req.file.filename : null;
    const [result] = await db.query(
      `INSERT INTO members (name, role_fr, role_en, student_number, photo, display_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.name, data.role_fr, data.role_en, data.student_number, photo, data.display_order]
    );
    res.status(201).json({ id: result.insertId, ...data, photo });
  } catch (err) {
    next(err);
  }
});

// PUT /api/members/:id  (admin)
router.put('/:id', requireAuth, upload.single('photo'), async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const { data, errors } = readMember(req.body);
    if (errors.length) {
      if (req.file) removeUpload(req.file.filename);
      return res.status(400).json({ error: errors.join(' · ') });
    }
    const [existing] = await db.query('SELECT photo FROM members WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ error: 'Membre introuvable' });

    let photo = existing[0].photo;
    if (req.file) {
      removeUpload(photo);
      photo = req.file.filename;
    }
    await db.query(
      `UPDATE members SET name = ?, role_fr = ?, role_en = ?, student_number = ?,
        photo = ?, display_order = ? WHERE id = ?`,
      [data.name, data.role_fr, data.role_en, data.student_number, photo, data.display_order, id]
    );
    res.json({ id, ...data, photo });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/members/:id  (admin)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const [existing] = await db.query('SELECT photo FROM members WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ error: 'Membre introuvable' });
    await db.query('DELETE FROM members WHERE id = ?', [id]);
    removeUpload(existing[0].photo);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
