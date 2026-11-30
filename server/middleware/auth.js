// Vérifie que la requête vient d'un membre du bureau connecté.
// Le jeton JWT est stocké dans un cookie httpOnly nommé "token".
const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: 'Connexion requise' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expirée, reconnectez-vous' });
  }
}

module.exports = { requireAuth };
