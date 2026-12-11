# Covoit' Orchestre — lisez-moi

Déclinaison de Covoit' Athlé Laval (dossier `covoit/`, V0.91) pour un orchestre : covoiturage entre musiciens pour les répétitions du jeudi soir au PHAKT (Centre culturel Colombier, 5 place des Colombes, Rennes), et hébergement entre musiciens (« Un lit pour la nuit »).
Propriétaire et administrateur : Pascal Gautier (pgautier@pascal-robotics.fr).

- Adresse publique : https://pascal-robotics.fr/orchestre/
- Dépôt : `Pascalgautier/pascal-robotics`, dossier `orchestre/`. Ne touchez à rien en dehors de ce dossier.
- Même projet Firebase que Covoit' Athlé (`covoit-athle`), mêmes règles Firestore. Les données sont séparées : le chemin est `g/{sha256('orch:'+CODE)}` (contre `'covoit:'+CODE` pour l'athlé), et le stockage local du téléphone utilise le préfixe `orch-` (contre `covoit-`), car les deux applis sont sur le même domaine.

Le code, les conventions et la structure des données sont ceux de `covoit/README.md` et `covoit/PASSATION.md` : lisez-les. Ce fichier ne liste que les différences.

## Différences avec Covoit' Athlé

- Vocabulaire : musiciens au lieu de familles et parents, répétitions au lieu d'entraînements. Le champ `kids` de la fiche contient le pupitre (liste `INSTR` : Violon 1, Violon 2, Alto…). `role` vaut `musicien`.
- Deux lieux par défaut (`DEF_VENUES`, `SEASON`) : le Grand Cordel MJC, 18 rue des Plantes (salle habituelle, d'après Nathalie, jeudi 20 h 30 – 22 h 30, accueil 20 h 15) et le PHAKT, 5 place des Colombes (certaines répétitions). Deux boutons en haut de l'accueil, et la carte « Adresse de la prochaine répétition » (`whereCard`) en bas, avec Google Maps, Waze et Plans sur l'adresse écrite. La position du Grand Cordel sur la carte est approchée : à ajuster dans l'administration si besoin. Géocodage centré sur Rennes, rayon 130 km (Laval, Vitré, Saint-Malo…).
- Onglet « Un lit » (vue `vBeds`, carte d'accueil `bedCard`, bloc de la fiche `bedForm`). Champs ajoutés à la fiche musicien : `bed` (`''` | `'host'` | `'need'`), `bedN` (couchages, 1 à 6), `bedNote` (120 caractères). Ils sont dans `families/{uid}` : aucune règle Firestore à changer.
- Photo facultative (V1.06) : champ `photo` de la fiche, vignette JPEG 160×160 en `data:image/jpeg;base64,…` (moins de 30 Ko), réduite sur le téléphone avant l'envoi. Affichée dans la liste des musiciens, l'onglet « Un lit », la bulle et l'étiquette sur la carte. Aucune règle Firestore à changer.
- « Remarques » quitte la barre du bas : bouton dans Plus.
- Pas de vidéo de démarrage (celle de l'athlé), présentation en écrans au premier lancement. Le mode enfant 3D n'est plus proposé (le code est resté, inactif).
- Premier lancement par l'organisateur : s'il ouvre un code de groupe vide, l'appli crée le lieu PHAKT et une répétition le jeudi 20 h 30 – 22 h 30 au Grand Cordel, à corriger dans l'administration si les horaires diffèrent.
- Notifications ntfy : sujet séparé (`config.js`).

## Publier

Comme pour l'athlé : augmenter `APP_VER` / `APP_MAJ` dans `index.html` et `CACHE` dans `sw.js` (`orch-v1` → `orch-v2`), vérifier la syntaxe (`node --check`), commit en français, push sur `main`.
