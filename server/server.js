// =====================================================================
// AEB uOttawa — Serveur Node.js + Express
// Sert les pages du frontend (dossier public/) et l'API JSON (/api/...)
// =====================================================================
require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const initDb = require('./init-db');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'changez-moi') {
  console.warn('⚠️  JWT_SECRET n\'est pas défini dans .env — utilisez une valeur secrète en production.');
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-a-changer';
}

const app = express();
const PORT = process.env.PORT || 3000;

// Derrière l'hébergeur (Railway, Render…) : bonne IP et cookies sécurisés en https
app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// En-têtes de sécurité simples
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ---------- API ----------
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/members', require('./routes/members'));
app.use('/api/photos', require('./routes/photos'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/settings', require('./routes/settings'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api', (req, res) => res.status(404).json({ error: 'Route API introuvable' }));

// ---------- Fichiers servis tels quels ----------
// public/ : espace admin (HTML), photos téléversées, images
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

// ---------- Frontend React ----------
// client/dist est créé par « npm run build » (Vite)
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(CLIENT_DIST));

// Toutes les autres pages (/evenements, /bureau…) renvoient l'app React,
// et React Router affiche la bonne page.
app.get(/^\/(?!api\/|admin\/|uploads\/).*/, (req, res, next) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use((req, res) => {
  res.status(404).type('text').send('Page introuvable');
});

// ---------- Gestion des erreurs ----------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || /Format accepté/.test(err.message)) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image trop lourde (5 Mo maximum)' : err.message;
    return res.status(400).json({ error: msg });
  }
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur' });
});

initDb()
  .catch((err) => console.error('⚠️  Initialisation de la base impossible :', err.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`✅ Site AEB uOttawa démarré sur le port ${PORT}`);
    });
  });
