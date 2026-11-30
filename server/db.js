// Connexion à MySQL avec un pool de connexions (mysql2, version promesses)
// En local : variables DB_* du fichier .env
// En ligne (Railway, etc.) : DATABASE_URL ou MYSQL_URL, ou variables MYSQL*
const mysql = require('mysql2/promise');

const COMMON = {
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // renvoie les DATE/TIME comme texte ("2026-12-05")
  charset: 'utf8mb4'
};

function config() {
  const url = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (url) {
    const u = new URL(url);
    return {
      host: u.hostname,
      port: Number(u.port) || 3306,
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: u.pathname.replace(/^\//, '') || 'aebuo'
    };
  }
  return {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'aebuo'
  };
}

const pool = mysql.createPool({ ...config(), ...COMMON });

module.exports = pool;
module.exports.config = config;
