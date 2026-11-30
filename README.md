# FloraDesk

Application web de gestion quotidienne d’une pépinière, réalisée en HTML, CSS et JavaScript natifs.

## Démarrer

Le navigateur doit charger `plants.json` via HTTP. Dans ce dossier, démarrez un serveur statique local (par exemple avec l’extension Live Server de votre éditeur), puis ouvrez la page `index.html` servie par celui-ci. L’ouverture directe du fichier HTML peut empêcher le navigateur de lire le JSON.

## Fonctions

- Chargement initial de l’inventaire depuis `plants.json`.
- Ajout, modification et suppression de plantes, avec sauvegarde locale dans le navigateur.
- Signal visuel lorsque le stock est inférieur ou égal à 5 plants.
- Recherche, filtre par catégorie, tri par nom, stock ou valeur, et export CSV.
- Indicateurs : références, quantité totale et valeur estimée du stock.
- Météo courante et prévisions sur cinq jours, avec recherche de ville et conseil d’arrosage indicatif.

La météo utilise les API publiques d’[Open-Meteo](https://open-meteo.com/en/docs) et de [géocodage Open-Meteo](https://open-meteo.com/en/docs/geocoding-api). Une connexion Internet est nécessaire pour cette partie.
