// Prépare la base au démarrage du serveur :
// 1. si les tables n'existent pas encore, exécute schema.sql puis seed.sql ;
// 2. si aucun compte admin n'existe et que ADMIN_EMAIL / ADMIN_PASSWORD
//    sont définis, crée ce premier compte.
// Les données existantes ne sont JAMAIS effacées.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const db = require('./db');

// Retire CREATE DATABASE / USE pour travailler dans la base configurée
function loadSql(file) {
  return fs.readFileSync(path.join(__dirname, '..', 'database', file), 'utf8')
    .replace(/CREATE DATABASE[\s\S]*?;/i, '')
    .replace(/^\s*USE\s+\w+\s*;\s*$/gim, '');
}

async function initDb() {
  const [tables] = await db.query("SHOW TABLES LIKE 'users'");
  if (!tables.length) {
    console.log('🗄️  Base vide : création des tables et des données d\'exemple…');
    const conn = await mysql.createConnection({ ...db.config(), multipleStatements: true, charset: 'utf8mb4' });
    try {
      await conn.query(loadSql('schema.sql'));
      await conn.query(loadSql('seed.sql'));
    } finally {
      await conn.end();
    }
    console.log('🗄️  Base prête.');
  }

  // Remplace les valeurs d'exemple encore présentes par les vraies coordonnées
  // (ne touche jamais une valeur déjà modifiée depuis l'admin)
  const REAL = [
    ['contact_email', 'aebuo@example.com', 'aebuo-uobsa@gmail.com'],
    ['instagram_url', 'https://www.instagram.com/', 'https://www.instagram.com/aebuo_uobsa/'],
    ['facebook_url', 'https://www.facebook.com/', '']
  ];
  for (const [key, placeholder, value] of REAL) {
    await db.query('UPDATE settings SET setting_value = ? WHERE setting_key = ? AND setting_value = ?', [value, key, placeholder]);
  }

  // Texte « Pourquoi nous rejoindre ? » (ajouté après les tests utilisateurs).
  // INSERT IGNORE : n'écrase jamais un texte déjà modifié depuis l'admin.
  // Une raison par ligne ; le bureau peut le compléter dans Réglages.
  const WHY_JOIN = [
    ['why_join_fr',
      "Rencontrer d'autres étudiants burkinabè et amis du Burkina Faso à uOttawa.\n" +
      'Être informé de nos événements culturels, académiques, sociaux et sportifs.\n' +
      'Recevoir un accueil et des conseils pratiques à votre arrivée à Ottawa.\n' +
      'Faire rayonner la culture burkinabè sur le campus.'],
    ['why_join_en',
      'Meet other Burkinabè students and friends of Burkina Faso at uOttawa.\n' +
      'Stay informed about our cultural, academic, social and sports events.\n' +
      'Get a warm welcome and practical tips when you arrive in Ottawa.\n' +
      'Help Burkinabè culture shine on campus.']
  ];
  for (const [key, value] of WHY_JOIN) {
    await db.query('INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)', [key, value]);
  }

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (email && password) {
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM users');
    if (n === 0) {
      const hash = await bcrypt.hash(password, 12);
      await db.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hash]);
      console.log(`👤 Premier compte admin créé : ${email}`);
    }
  }
}

module.exports = initDb;
