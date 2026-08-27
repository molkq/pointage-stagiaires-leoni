// routes/token.routes.js
const express = require("express");
const QRCode = require("qrcode");
const { getOrCreateTodayToken, isTokenValidToday } = require("../services/qrService");

const router = express.Router();

// GET /api/token/current
// Utilisé par l'écran affiché à l'entrée : renvoie le token du jour + son image QR.
router.get("/current", async (req, res) => {
  try {
    const tokenRow = getOrCreateTodayToken();

    // L'URL encodée dans le QR pointe vers la page de pointage, avec le token en paramètre.
    // req.protocol + req.get("host") permet que ça marche aussi bien en local qu'ailleurs.
    const pointageUrl = `${req.protocol}://${req.get("host")}/pointage.html?token=${tokenRow.token}`;

    const qrImage = await QRCode.toDataURL(pointageUrl);

    res.json({
      token: tokenRow.token,
      dateValidite: tokenRow.date_validite,
      url: pointageUrl,
      qrImage, // image encodée en base64, directement utilisable dans une balise <img>
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la génération du QR code." });
  }
});

// GET /api/token/verify?token=xxxx
// Utilisé par la page de pointage juste après le scan, pour vérifier que le token est bien celui du jour.
router.get("/verify", (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ valid: false, message: "Token manquant." });

  const valid = isTokenValidToday(token);
  res.json({ valid: Boolean(valid) });
});

module.exports = router;
