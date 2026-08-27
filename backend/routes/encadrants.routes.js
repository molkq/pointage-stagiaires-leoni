// routes/encadrants.routes.js
const express = require("express");
const db = require("../db/database");

const router = express.Router();

// GET /api/encadrants - utilisé pour remplir la liste déroulante du formulaire d'inscription
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT id, nom, prenom FROM encadrants ORDER BY nom").all();
  res.json(rows);
});

module.exports = router;
