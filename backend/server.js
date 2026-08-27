// server.js
// Point d'entrée de l'application : configure Express, sert le frontend, branche les routes API.

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json()); // permet de lire le JSON envoyé par le frontend (req.body)

// Sert les fichiers du dossier /frontend directement (index.html, pointage.html, etc.)
app.use(express.static(path.join(__dirname, "../frontend")));

// Routes API, chacune dans son propre fichier pour rester lisible
app.use("/api/stagiaires", require("./routes/stagiaires.routes"));
app.use("/api/encadrants", require("./routes/encadrants.routes"));
app.use("/api/token", require("./routes/token.routes"));
app.use("/api/pointages", require("./routes/pointages.routes"));

app.listen(PORT, () => {
  console.log(`Serveur de pointage démarré : http://localhost:${PORT}`);
});
