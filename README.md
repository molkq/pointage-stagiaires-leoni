# Plateforme de pointage numérique des stagiaires — Leoni Maasedine

## Comment lancer le projet en local (VS Code)

1. Ouvre le dossier `pointage-app` dans VS Code.
2. Ouvre un terminal (Terminal > New Terminal) et place-toi dans le dossier backend :
   ```
   cd backend
   ```
3. Installe les dépendances (à faire une seule fois) :
   ```
   npm install
   ```
4. Génère les fake data (stagiaires, encadrants) :
   ```
   npm run seed
   ```
5. Démarre le serveur :
   ```
   npm start
   ```
6. Ouvre ton navigateur sur :
   - **http://localhost:3000** → écran QR (celui qui serait affiché à l'entrée)
   - **http://localhost:3000/inscription.html** → formulaire d'inscription
   - **http://localhost:3000/admin.html** → tableau de bord admin

## Tester le flux complet

1. Sur `http://localhost:3000`, un QR code s'affiche.
2. Comme tu es sur le même ordinateur, clique-droit sur le QR (ou ouvre les infos réseau) pour récupérer
   l'URL encodée — plus simple : ouvre `http://localhost:3000/pointage.html?token=LE_TOKEN_AFFICHÉ`
   (le token est aussi visible en console développeur ou via `http://localhost:3000/api/token/current`).
3. Entre un matricule existant (ex: `STG001` à `STG015`, générés par le seed).
4. Vérifie que le pointage apparaît sur `admin.html`.

Pour un vrai test avec ton téléphone : ton PC et ton téléphone doivent être sur le même réseau Wi-Fi,
et tu dois remplacer `localhost` par l'adresse IP locale de ton PC (ex: `192.168.1.x:3000`) dans le
navigateur du téléphone. On pourra voir ça ensemble si tu veux tester avec un vrai smartphone.

## Structure du projet

```
pointage-app/
├── backend/
│   ├── server.js              → point d'entrée du serveur
│   ├── db/
│   │   ├── database.js        → connexion SQLite + création des 4 tables
│   │   └── seed.js            → génère les fake data
│   ├── services/
│   │   └── qrService.js       → logique de rotation quotidienne du token QR
│   ├── routes/
│   │   ├── stagiaires.routes.js
│   │   ├── encadrants.routes.js
│   │   ├── token.routes.js
│   │   └── pointages.routes.js
│   └── database/pointage.db   → fichier de base de données (généré après le seed)
└── frontend/
    ├── index.html             → écran QR (entrée)
    ├── inscription.html       → formulaire du 1er jour
    ├── pointage.html          → page ouverte après scan du QR
    ├── admin.html             → tableau de bord + export CSV
    └── assets/style.css
```

## Règles métier déjà implémentées

- Un stagiaire ne peut pointer qu'une seule fois par jour (contrainte en base + vérification côté serveur).
- Le QR code change automatiquement chaque jour ; un ancien token est rejeté.
- Heure limite fixée à 09h30 (validée avec l'encadrant) : au-delà, le statut est "en retard".
