// Routes des réglages du site : /api/settings
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { clean } = require('../validate');

const router = express.Router();

// Seules ces clés peuvent être lues/modifiées
const KEYS = [
  'about_fr', 'about_en', 'mission_fr', 'mission_en',
  'why_join_fr', 'why_join_en',
  'contact_email', 'instagram_url', 'facebook_url'
];

// GET /api/settings  (public) → { about_fr: "...", ... }
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const out = {};
    rows.forEach((r) => {
      if (KEYS.includes(r.setting_key)) out[r.setting_key] = r.setting_value;
    });
    res.json(out);
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings  (admin) → corps : { about_fr: "...", ... }
router.put('/', requireAuth, async (req, res, next) => {
  try {
    const entries = Object.entries(req.body || {}).filter(([k]) => KEYS.includes(k));
    if (!entries.length) return res.status(400).json({ error: 'Aucun réglage valide' });
    for (const [key, value] of entries) {
      const v = clean(value, 2000);
      if (key.endsWith('_url') && v && !/^https?:\/\//.test(v)) {
        return res.status(400).json({ error: `Lien invalide pour ${key}` });
      }
      await db.query(
        `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, v]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
