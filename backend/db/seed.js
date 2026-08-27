// db/seed.js
// Remplit la base avec des données fictives, pour pouvoir tester l'application
// sans attendre les vraies données de Leoni (comme prévu dans le cahier des charges).
// Lancer avec : npm run seed

const db = require("./database");

// On vide les tables avant de reseeder, pour pouvoir relancer ce script plusieurs fois sans erreur
db.exec("DELETE FROM pointages; DELETE FROM stagiaires; DELETE FROM encadrants; DELETE FROM qr_tokens;");

const insertEncadrant = db.prepare("INSERT INTO encadrants (nom, prenom) VALUES (?, ?)");
const encadrants = [
  insertEncadrant.run("Ben Salah", "Karim"),
  insertEncadrant.run("Trabelsi", "Amira"),
  insertEncadrant.run("Gharbi", "Sami"),
];

const insertStagiaire = db.prepare(
  `INSERT INTO stagiaires (matricule, nom, prenom, email, projet, encadrant_id)
   VALUES (?, ?, ?, ?, ?, ?)`
);

const prenoms = ["Yassine", "Mariem", "Ahmed", "Sarra", "Wassim", "Rania", "Firas", "Nour", "Aziz", "Lina"];
const noms = ["Jaziri", "Cherni", "Bouzid", "Aloui", "Mansouri", "Ferchichi", "Hammami", "Khelifi"];

for (let i = 1; i <= 15; i++) {
  const matricule = `STG${String(i).padStart(3, "0")}`;
  const nom = noms[i % noms.length];
  const prenom = prenoms[i % prenoms.length];
  const encadrantId = encadrants[i % encadrants.length].lastInsertRowid;
  insertStagiaire.run(matricule, nom, prenom, `${prenom.toLowerCase()}.${nom.toLowerCase()}@example.com`, "Projet démo", encadrantId);
}

console.log("Fake data insérée : 3 encadrants, 15 stagiaires (matricules STG001 à STG015).");
