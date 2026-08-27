// routes/pointages.routes.js
const express = require("express");
const db = require("../db/database");
const { isTokenValidToday, todayISO } = require("../services/qrService");

const router = express.Router();

const HEURE_LIMITE = "09:30:00"; // décidé avec l'encadrant

// POST /api/pointages
// Body attendu : { matricule, token }
// C'est ici que se joue la sécurité : le token doit être celui du jour, sinon refus.
router.post("/", (req, res) => {
  const { matricule, token } = req.body;

  if (!matricule || !token) {
    return res.status(400).json({ error: "Matricule et token sont requis." });
  }

  // 1) Le QR scanné est-il bien celui généré aujourd'hui ?
  const tokenRow = isTokenValidToday(token);
  if (!tokenRow) {
    return res.status(400).json({ error: "QR code invalide ou expiré. Merci de rescanner le code affiché." });
  }

  // 2) Le matricule correspond-il à un stagiaire inscrit ?
  const stagiaire = db.prepare("SELECT * FROM stagiaires WHERE matricule = ?").get(matricule);
  if (!stagiaire) {
    return res.status(404).json({ error: "Matricule inconnu. Merci de vous inscrire d'abord." });
  }

  // 3) Ce stagiaire n'a-t-il pas déjà pointé aujourd'hui ? (contrainte UNIQUE en base + vérif explicite pour message clair)
  const today = todayISO();
  const dejaPointe = db
    .prepare("SELECT * FROM pointages WHERE stagiaire_id = ? AND date_pointage = ?")
    .get(stagiaire.id, today);
  if (dejaPointe) {
    return res.status(409).json({
      error: `Vous avez déjà pointé aujourd'hui à ${dejaPointe.heure_pointage}.`,
    });
  }

  // 4) Calcul de l'heure et du statut (à l'heure / en retard) selon le seuil 09h30
  const now = new Date();
  const heure = now.toTimeString().slice(0, 8); // HH:MM:SS
  const statut = heure <= HEURE_LIMITE ? "présent" : "en retard";

  db.prepare(
    `INSERT INTO pointages (stagiaire_id, qr_token_id, date_pointage, heure_pointage, statut)
     VALUES (?, ?, ?, ?, ?)`
  ).run(stagiaire.id, tokenRow.id, today, heure, statut);

  res.status(201).json({
    message: "Présence enregistrée avec succès.",
    nom: stagiaire.nom,
    prenom: stagiaire.prenom,
    heure,
    statut,
  });
});

// GET /api/pointages?date=YYYY-MM-DD
// Liste des pointages pour une date donnée (par défaut aujourd'hui). Utilisé côté admin.
router.get("/", (req, res) => {
  const date = req.query.date || todayISO();
  const rows = db
    .prepare(
      `SELECT p.date_pointage, p.heure_pointage, p.statut,
              s.matricule, s.nom, s.prenom, s.projet
       FROM pointages p
       JOIN stagiaires s ON s.id = p.stagiaire_id
       WHERE p.date_pointage = ?
       ORDER BY p.heure_pointage`
    )
    .all(date);
  res.json(rows);
});

// GET /api/pointages/export?date=YYYY-MM-DD
// Génère un fichier CSV téléchargeable pour une date donnée (export admin).
router.get("/export", (req, res) => {
  const date = req.query.date || todayISO();
  const rows = db
    .prepare(
      `SELECT s.matricule, s.nom, s.prenom, s.projet, p.heure_pointage, p.statut
       FROM pointages p
       JOIN stagiaires s ON s.id = p.stagiaire_id
       WHERE p.date_pointage = ?
       ORDER BY p.heure_pointage`
    )
    .all(date);

  const header = "Matricule,Nom,Prenom,Projet,Heure,Statut\n";
  const csvBody = rows
    .map((r) => [r.matricule, r.nom, r.prenom, r.projet || "", r.heure_pointage, r.statut].join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename=pointages_${date}.csv`);
  res.send(header + csvBody);
});

module.exports = router;
