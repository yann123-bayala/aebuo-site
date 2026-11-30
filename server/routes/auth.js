// Routes de connexion du bureau : /api/auth
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { clean } = require('../validate');

const router = express.Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 8 * 60 * 60 * 1000 // 8 heures
};

// Limite simple contre les essais de mot de passe en boucle
const attempts = new Map();
function tooManyAttempts(ip) {
  const now = Date.now();
  const entry = attempts.get(ip) || { count: 0, first: now };
  if (now - entry.first > 15 * 60 * 1000) {
    entry.count = 0;
    entry.first = now;
  }
  entry.count += 1;
  attempts.set(ip, entry);
  return entry.count > 10;
}

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    if (tooManyAttempts(req.ip)) {
      return res.status(429).json({ error: 'Trop de tentatives, réessayez plus tard' });
    }
    const email = clean(req.body.email).toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Courriel et mot de passe requis' });
    }

    const [rows] = await db.query('SELECT id, email, password_hash FROM users WHERE email = ?', [email]);
    const user = rows[0];
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (!ok) {
      return res.status(401).json({ error: 'Courriel ou mot de passe incorrect' });
    }

    attempts.delete(req.ip);
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.cookie('token', token, COOKIE_OPTIONS);
    res.json({ id: user.id, email: user.email });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('token', { ...COOKIE_OPTIONS, maxAge: undefined });
  res.json({ ok: true });
});

// GET /api/auth/me : qui est connecté ?
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

// PUT /api/auth/password : changer son mot de passe
router.put('/password', requireAuth, async (req, res, next) => {
  try {
    const current = String(req.body.current || '');
    const next_ = String(req.body.next || '');
    if (next_.length < 8) {
      return res.status(400).json({ error: 'Le nouveau mot de passe doit avoir au moins 8 caractères' });
    }
    const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash))) {
      return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
    }
    const hash = await bcrypt.hash(next_, 12);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
