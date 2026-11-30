// Crée (ou met à jour) un compte du bureau pour l'espace admin.
// Utilisation : npm run create-admin -- courriel@exemple.com MotDePasse123
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../server/db');

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.log('Utilisation : npm run create-admin -- courriel@exemple.com MotDePasse123');
    process.exit(1);
  }
  if (password.length < 8) {
    console.log('Le mot de passe doit avoir au moins 8 caractères.');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 12);
  await db.query(
    `INSERT INTO users (email, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [email.trim().toLowerCase(), hash]
  );
  console.log(`✅ Compte admin prêt : ${email}`);
  await db.end();
}

main().catch((err) => {
  console.error('Erreur :', err.message);
  process.exit(1);
});
