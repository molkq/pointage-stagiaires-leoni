// services/qrService.js
// Logique centrale de la rotation quotidienne du QR code, décidée avec l'encadrant.
// Idée : à chaque appel, on vérifie s'il existe déjà un token pour la date du jour.
// - S'il existe, on le réutilise (pour que le même QR reste valable toute la journée).
// - Sinon, on en crée un nouveau -> les tokens des jours précédents deviennent inutilisables.

const crypto = require("crypto");
const db = require("../db/database");

function todayISO() {
  // Renvoie la date du jour au format YYYY-MM-DD (fuseau horaire du serveur)
  return new Date().toISOString().slice(0, 10);
}

function getOrCreateTodayToken() {
  const today = todayISO();

  const existing = db
    .prepare("SELECT * FROM qr_tokens WHERE date_validite = ?")
    .get(today);

  if (existing) return existing;

  // Génère une chaîne aléatoire imprévisible (impossible à deviner ou reconstituer)
  const token = crypto.randomBytes(16).toString("hex");

  const info = db
    .prepare("INSERT INTO qr_tokens (token, date_validite) VALUES (?, ?)")
    .run(token, today);

  return db.prepare("SELECT * FROM qr_tokens WHERE id = ?").get(info.lastInsertRowid);
}

function isTokenValidToday(token) {
  const today = todayISO();
  const row = db
    .prepare("SELECT * FROM qr_tokens WHERE token = ? AND date_validite = ?")
    .get(token, today);
  return row || null;
}

module.exports = { getOrCreateTodayToken, isTokenValidToday, todayISO };
