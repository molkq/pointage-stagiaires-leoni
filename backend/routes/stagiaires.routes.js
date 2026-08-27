// routes/stagiaires.routes.js
const express = require("express");
const db = require("../db/database");

const router = express.Router();

// GET /api/stagiaires
// Liste complète des stagiaires (utilisé côté admin).
router.get("/", (req, res) => {
  const rows = db
    .prepare(
      `SELECT s.id, s.matricule, s.nom, s.prenom, s.projet,
              e.nom AS encadrant_nom, e.prenom AS encadrant_prenom
       FROM stagiaires s
       LEFT JOIN encadrants e ON e.id = s.encadrant_id
       ORDER BY s.nom`
    )
    .all();
  res.json(rows);
});

// GET /api/stagiaires/:matricule
// Recherche d'un stagiaire par matricule (utilisé sur la page de pointage,
// pour afficher son nom avant confirmation, sans exposer toute la liste).
router.get("/:matricule", (req, res) => {
  const row = db
    .prepare("SELECT id, matricule, nom, prenom FROM stagiaires WHERE matricule = ?")
    .get(req.params.matricule);

  if (!row) return res.status(404).json({ error: "Matricule introuvable." });
  res.json(row);
});

// POST /api/stagiaires
// Inscription du 1er jour : formulaire complet, une seule fois par stagiaire.
router.post("/", (req, res) => {
  const { matricule, nom, prenom, email, projet, encadrantId } = req.body;

  if (!matricule || !nom || !prenom) {
    return res.status(400).json({ error: "Matricule, nom et prénom sont obligatoires." });
  }

  try {
    const info = db
      .prepare(
        `INSERT INTO stagiaires (matricule, nom, prenom, email, projet, encadrant_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(matricule, nom, prenom, email || null, projet || null, encadrantId || null);

    res.status(201).json({ id: info.lastInsertRowid, message: "Inscription réussie." });
  } catch (err) {
    // Erreur SQLite si le matricule existe déjà (contrainte UNIQUE)
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Ce matricule est déjà inscrit." });
    }
    console.error(err);
    res.status(500).json({ error: "Erreur serveur lors de l'inscription." });
  }
});

module.exports = router;
