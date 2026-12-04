# Covoit' Athlé Laval — document de passation

Dernière mise à jour : 4 décembre 2026 · version en ligne **V0.84**
Propriétaire, organisateur et administrateur : Pascal Gautier (pgautier@pascal-robotics.fr)

Ce document permet à quelqu'un (une personne ou une IA) de reprendre l'appli sans contexte.
Le `README.md` du même dossier détaille les fonctions et les conventions de code ; lire les deux.

---

## 1. En une minute

- **Quoi** : appli web (PWA) de covoiturage entre parents du club d'athlétisme de Laval : entraînements au Palindrome (hiver) et au stade Manuela Montebrun (été).
- **Où** : https://pascal-robotics.fr/covoit/ (lien court à partager : https://pascal-robotics.fr/athle)
- **Code** : dépôt GitHub `Pascalgautier/pascal-robotics`, dossier `covoit/` uniquement. Le reste du dépôt est le site Pascal Robotics : ne pas y toucher.
- **Hébergement** : GitHub Pages. Un `git push` sur `main` publie en 1 à 2 minutes.
- **Données** : Firebase, projet `covoit-athle` (Firestore + Authentication).
- **Accès au groupe** : chaque groupe a un **code** (ex. le groupe du club). Le code n'est **jamais** écrit dans ce dépôt public : Pascal le connaît. Le chemin des données est `g/{sha256('covoit:'+CODE)}/...`.

## 2. Publier une modification

1. Modifier `covoit/index.html` (tout le code est dans ce fichier).
2. Incrémenter `APP_VER` (ex. `V0.84` → `V0.85`) et `APP_MAJ` (date) dans `index.html`, et `CACHE` dans `sw.js` (`covoit-v82` → `covoit-v83`).
3. Vérifier la syntaxe : extraire le `<script type="module">` et lancer `node --check` dessus.
4. Commit en français, puis `git push origin HEAD:main`.
5. Les téléphones se mettent à jour seuls (vérification toutes les 2 min et au retour au premier plan, depuis V0.66/V0.75). Secours : bouton rond **↻** dans l'en-tête.

## 3. Structure des données (Firestore, sous `g/{hachage}/`)

| Chemin | Contenu | Qui écrit |
|---|---|---|
| `meta/config` | `venues` (lieux), `name` (nom du groupe), `admins` (uid des responsables) | organisateur, responsables |
| `sessions/{id}` | créneaux d'entraînement (jour, horaires, lieu) | organisateur, responsables |
| `families/{uid}` | fiche famille : parent, enfants, téléphone, adresse/zone, `rides`, `rec`, `live` (trajet en direct : st go/ready, lat, lon, at) | la famille elle-même ; organisateur et responsables |
| `feedback/{id}` | remarques des parents | tout le monde crée, organisateur lit |
| `stats/{id}` | compteurs d'usage sans position (`t`: open, go, arrive, follow, share, book) | tout le monde crée, organisateur lit |
| `pings/{id}` | « Je suis prêt ! » du mode enfant (`to` = conducteur, `f` = famille) | tout le monde crée, seul le destinataire lit |

Règles de sécurité : `covoit/firestore.rules`. **Elles ne se publient pas avec le site** : il faut les recopier à la main dans la console Firebase (Firestore › Règles › Publier).
État au 4 déc. 2026 : la version avec `isAdmin` et `stats` est publiée ; le bloc `pings` (mode enfant) est dans le fichier mais **n'a peut-être pas encore été publié** — à vérifier avec Pascal.

## 4. Rôles

- **Organisateur** : compte email `pgautier@pascal-robotics.fr` (Plus › Organisateur). Voit le bouton orange **⚙ Admin** : activité, création de groupes, responsables, horaires, lieux, familles, remarques.
- **Responsable de groupe** : parent nommé par l'organisateur (`meta/config.admins`). Gère horaires, lieux et familles de **son** groupe seulement.
- **Parents** : connexion anonyme automatique. Attention : l'identité est liée au téléphone (changer de téléphone = nouvelle identité ; l'organisateur peut corriger une fiche).

## 5. Fonctions principales (état actuel)

- Carte Leaflet de Laval, inscription des familles (prénoms seulement), propositions et réservations de places, semaine type, équité, remarques.
- **Vidéo de présentation** au premier lancement, précédée d'une animation dessinée de 3 s (voiture, parent, enfant).
- **Trajet en direct** : « Je suis prêt » puis « Je pars » ; position GPS envoyée toutes les ~8 s ; « À bord » / « Bien arrivé ».
- **Suivi de la voiture** (lien `#g=CODE&f=UID`) : trajet complet A → B façon Waze (parcouru en gris, reste en bleu), carte orientée « route en haut » (plugin leaflet-rotate, bouton Nord/Route), temps restant, distance, barre de progression, alerte sonore et vibration, animation à l'arrivée ; après la prise en charge, la destination devient le lieu d'arrivée.
- **Mode enfant** (lien `#g=CODE&kid=UID_FAMILLE`) : écran simplifié, vue **3D three.js** sur carte OpenStreetMap stylisée (pincer pour dézoomer, « Tout voir », « La voiture »), boutons « Je suis prêt ! », « Appeler », « Essayer une voiture ».
- **Groupes privés** (ex. groupe de Lucie) créés depuis l'administration ; invitation WhatsApp toute rédigée avec animation d'accueil personnalisée (`&hello=Prénom`).
- **Annoncer mon trajet** (carte verte sur l'accueil) : message pour le groupe WhatsApp + rappels individuels WhatsApp ou SMS ; liens en `&app=1` (pas de vidéo).
- **Statistiques** (organisateur) : 7 j / 30 j, histogramme 8 semaines, export CSV.

## 6. Limites connues

- **Arrière-plan** : une appli web ne peut pas envoyer le GPS quand elle n'est pas à l'écran. Le conducteur doit garder Covoit' au premier plan (ou en écran partagé Android). Consigne affichée depuis V0.84. Solution durable possible : appli Android (Capacitor + géolocalisation en arrière-plan), non faite.
- **WhatsApp Business** : sur le téléphone de Pascal, les liens `wa.me` s'ouvrent dans WhatsApp Business (comptes séparés). Contournement : bouton « 📋 Copier » puis coller dans la bonne WhatsApp.
- **« Action refusée (droits insuffisants) »** vu le 4 déc. sur le téléphone de Pascal pendant un trajet. Depuis V0.82, le message précise l'action refusée et le rôle (`org`, début d'uid) : demander une capture si ça revient.
- Les tuiles OpenStreetMap et l'itinéraire OSRM sont des services publics gratuits : usage raisonnable seulement.
- iPhone : pas testé en profondeur.

## 7. À faire (au 4 déc. 2026)

1. Voix de la vidéo de présentation : Pascal l'enregistre lui-même (VoiceStudio) ; fournir le texte phrase par phrase et recaler sur les bulles.
2. Mode d'emploi animé : un pour les responsables de groupe (Lucie), un pour l'administration.
3. Vérifier la publication des règles `pings` dans Firebase.
4. Suivre la réponse de Lucie, puis la nommer responsable de son groupe.
5. Éventuellement : appli Android pour le GPS en arrière-plan.

## 8. Tester en local

- Servir le dossier : `python3 -m http.server` dans `covoit/`, puis ouvrir `index.html`.
- Mode démonstration : `config.js` avec `firebase: null`, ou bouton « Voir une démonstration ».
- Tests automatisés possibles avec Playwright (Leaflet, three.js et tuiles peuvent être servis localement si le réseau les bloque).
