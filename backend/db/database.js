// db/database.js
// Ce fichier fait 2 choses : (1) ouvrir/créer le fichier de base de données SQLite,
// (2) créer les 4 tables si elles n'existent pas encore (schéma validé avec l'encadrant).
// "IF NOT EXISTS" permet de relancer ce script sans effacer les données existantes.

const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "../database/pointage.db");
const db = new Database(dbPath);

// PRAGMA foreign_keys : SQLite n'active pas les clés étrangères par défaut,
// il faut le demander explicitement pour que les relations soient respectées.
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS encadrants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    prenom TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS stagiaires (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    matricule TEXT UNIQUE NOT NULL,
    nom TEXT NOT NULL,
    prenom TEXT NOT NULL,
    email TEXT,
    projet TEXT,
    encadrant_id INTEGER,
    FOREIGN KEY (encadrant_id) REFERENCES encadrants(id)
  );

  CREATE TABLE IF NOT EXISTS qr_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT UNIQUE NOT NULL,
    date_validite TEXT NOT NULL,       -- format YYYY-MM-DD, un seul token "actif" par jour
    date_creation TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS pointages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stagiaire_id INTEGER NOT NULL,
    qr_token_id INTEGER NOT NULL,
    date_pointage TEXT NOT NULL,       -- YYYY-MM-DD
    heure_pointage TEXT NOT NULL,      -- HH:MM:SS
    statut TEXT NOT NULL,              -- "présent" ou "en retard"
    UNIQUE (stagiaire_id, date_pointage),   -- règle métier : 1 pointage par jour et par stagiaire
    FOREIGN KEY (stagiaire_id) REFERENCES stagiaires(id),
    FOREIGN KEY (qr_token_id) REFERENCES qr_tokens(id)
  );
`);

module.exports = db;
