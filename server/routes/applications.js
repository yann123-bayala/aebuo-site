// Routes des demandes d'adhésion : /api/applications
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { clean, orNull, isEmail, toId } = require('../validate');

const router = express.Router();
const STATUSES = ['en_attente', 'acceptee', 'refusee'];

// POST /api/applications  (public : formulaire d'adhésion)
router.post('/', async (req, res, next) => {
  try {
    // Champ piège anti-robot : invisible pour les humains
    if (req.body.website) return res.status(201).json({ ok: true });

    const data = {
      first_name: clean(req.body.first_name, 100),
      last_name: clean(req.body.last_name, 100),
      email: clean(req.body.email).toLowerCase(),
      student_number: orNull(req.body.student_number, 20),
      program: orNull(req.body.program, 150),
      message: orNull(req.body.message, 2000)
    };
    const errors = [];
    if (!data.first_name) errors.push('first_name');
    if (!data.last_name) errors.push('last_name');
    if (!isEmail(data.email)) errors.push('email');
    if (data.student_number && !/^\d{1,20}$/.test(data.student_number)) errors.push('student_number');
    if (errors.length) return res.status(400).json({ error: 'invalid', fields: errors });

    await db.query(
      `INSERT INTO applications (first_name, last_name, email, student_number, program, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.first_name, data.last_name, data.email, data.student_number, data.program, data.message]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/applications?status=en_attente  (admin)
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const params = [];
    let sql = `SELECT a.*, u.email AS reviewer_email
               FROM applications a LEFT JOIN users u ON u.id = a.reviewed_by`;
    if (STATUSES.includes(req.query.status)) {
      sql += ' WHERE a.status = ?';
      params.push(req.query.status);
    }
    sql += ' ORDER BY a.created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/applications/:id  (admin : accepter / refuser)
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    const status = clean(req.body.status, 20);
    if (!id || !STATUSES.includes(status)) return res.status(400).json({ error: 'Requête invalide' });
    const [result] = await db.query(
      'UPDATE applications SET status = ?, reviewed_by = ? WHERE id = ?',
      [status, status === 'en_attente' ? null : req.user.id, id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Demande introuvable' });
    res.json({ ok: true, id, status });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applications/:id  (admin)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identifiant invalide' });
    const [result] = await db.query('DELETE FROM applications WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Demande introuvable' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
