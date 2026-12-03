# Covoit' Athlé Laval — lisez-moi

Appli de covoiturage entre parents pour les entraînements d'athlétisme à Laval (Palindrome l'hiver, stade Manuela Montebrun l'été).
Propriétaire et administrateur : Pascal Gautier (pgautier@pascal-robotics.fr).

- Adresse publique : https://pascal-robotics.fr/covoit/
- Dépôt : `Pascalgautier/pascal-robotics`, dossier `covoit/`
- Hébergement : GitHub Pages (domaine `pascal-robotics.fr`, fichier `CNAME` à la racine du dépôt)
- Base de données : Firebase (projet `covoit-athle`, Firestore + Authentication)

> Le reste du dépôt est le site Pascal Robotics. Ne modifie RIEN en dehors du dossier `covoit/`.

---

## 1. Règles pour toute modification (à lire avant de toucher au code)

1. Travaille uniquement dans `covoit/`.
2. Après chaque modification de `index.html`, `config.js` ou des icônes, **augmente le numéro de cache** dans `sw.js` :
   `const CACHE = 'covoit-v23';` → `'covoit-v24'`, etc. Sinon certains téléphones gardent l'ancienne version.
   Augmente aussi la version affichée en micro police sous le titre, dans `index.html` : `APP_VER` (`'V0.39'` → `'V0.40'`) et `APP_MAJ` (date du jour, `AAAA-MM-JJ`). `APP_NEE` = date de création, ne pas changer.
3. Vérifie que le JavaScript n'a pas d'erreur de syntaxe avant d'envoyer (voir § 6).
4. Garde le français pour tous les textes affichés. Ton : simple, direct, chaleureux.
5. Toute donnée venant de la base ou d'un utilisateur s'affiche avec `esc(...)` (protection contre l'injection de code). Ne jamais insérer un texte utilisateur en HTML brut.
6. Ne mets jamais de mot de passe dans le code. La clé `apiKey` de `config.js` n'est pas un secret (c'est normal pour Firebase), la sécurité est assurée par les règles Firestore.
7. Si tu changes la structure des données, mets aussi à jour `firestore.rules` **et** préviens Pascal : les règles doivent être recopiées à la main dans la console Firebase (Firestore > Règles > Publier).
8. Une modification par commit, avec un message clair en français.
9. Mise en ligne : un `git push` sur la branche `main` publie automatiquement en 1 à 2 minutes.

---

## 2. Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'appli : HTML, CSS et JavaScript dans un seul fichier |
| `config.js` | Configuration Firebase + email de l'organisateur. `firebase: null` = mode démonstration |
| `sw.js` | Service worker : rend l'appli installable et gère le cache (numéro `CACHE` à augmenter) |
| `manifest.webmanifest` | Nom, couleurs et icônes de l'appli installée |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | Icônes |
| `firestore.rules` | Règles de sécurité de la base (copie de référence, à publier dans la console Firebase) |
| `README.md` | Ce fichier |

Bibliothèques externes (chargées par CDN, rien à installer) :
- Leaflet 1.9.4 (carte) — fond de carte OpenStreetMap (`tile.openstreetmap.org`)
- Firebase JS 10.12.2 (modules ES depuis `gstatic.com`)
- Polices Google : Barlow, Barlow Condensed
- Géocodage des adresses : Géoplateforme IGN (`data.geopf.fr`), puis API Adresse (`api-adresse.data.gouv.fr`) en secours
- Itinéraire de l'aperçu « voiture en direct » : OSRM (`router.project-osrm.org`)

---

## 3. Fonctionnement général

- **Mode démonstration** : si `config.js` a `firebase: null`, ou si l'utilisateur clique « Voir une démonstration ». Familles et horaires d'exemple, rien n'est enregistré.
- **Mode réel** : l'utilisateur tape le **code du groupe**, communiqué par l'organisateur (ne jamais l'écrire dans ce dépôt public, ni dans le code). Le code est normalisé (majuscules, sans espaces, tirets ni accents), puis haché (SHA-256) : le hachage donne le chemin des données `g/{hachage}/...`. Sans le code, on ne trouve pas les données.
- **Connexion** : chaque parent est connecté automatiquement en **anonyme** (Firebase Auth). L'organisateur se connecte avec email + mot de passe dans Plus > Organisateur.
- **Organisateur** = compte dont l'email est `orgEmail` dans `config.js` (et `isOrg()` dans les règles). Lui seul gère horaires, lieux, macaron bleu, et lit les remarques.

### Onglets (barre du bas)
Accueil (carte + bandeaux Stade/Palindrome + bouton S'inscrire + prochain entraînement) · Semaine · Mes trajets · Familles (tableau) · Remarques · Plus (récap WhatsApp, équité, confidentialité, installation, organisateur).

### Fonctions principales
- Carte (Leaflet) : épingle jaune = stade (été), bleue = Palindrome (hiver), points = familles. Bulle avec boutons Waze / Google Maps / Plans.
- Par créneau et par sens (aller `a` / retour `r`) : « Je conduis » (nombre de places) ou « Je cherche une place », pour une fois ou chaque semaine. Réservation chez un conducteur.
- Imprévus : si un conducteur annule, ses passagers voient une alerte et les conducteurs disponibles.
- Bouton GO : ouvre Google Maps (tous les arrêts) / Waze / Plans.
- Récap de la semaine à copier ou envoyer sur WhatsApp ; tableau d'équité (trajets conduits sur 4 semaines).
- Macaron bleu « adresse validée » posé par l'organisateur.
- Départ en direct : de 3 h avant le début (aller) à 30 min après la fin (retour), un parent appuie sur « Je suis prêt à partir » → point vert clignotant, les autres réservent d'un clic ; « Je pars » → point vert fixe qui suit la position GPS du téléphone (appli ouverte), arrêt automatique à l'arrivée au lieu. Fonctions `nowSlot`, `vLive`, `startWatch`, `stopWatch`.
- Notifications à l'organisateur via ntfy (`notifyTopic` dans `config.js`, fonction `notifyOrg`) : nouvelle inscription, nouvelle remarque. Ne jamais y mettre de nom, téléphone ou adresse (le sujet est public).
- Compte à rebours jusqu'au prochain covoiturage proposé : grande carte sur l'accueil (`cdCard`), « ⏱ J-4 / 3 h / 25 min » sur les trajets de la semaine (`legCd`) et en micro-étiquette sur la carte (`cdMicro`). Rafraîchi chaque minute.
- Position approximative : une famille peut ne donner que son quartier ou un lieu connu. À l'envoi de la fiche, l'appli cherche la position d'après l'adresse puis le quartier (résultats limités à 30 km autour de Laval) ; si rien n'est trouvé, elle avertit (« Placer sur la carte » ou « Envoyer quand même »). Dans Familles : étiquette « Zone approximative », distance aux lieux d'entraînement, ou « ⚠ Pas encore placé sur la carte ». L'organisateur peut placer ou déplacer une famille (bouton « Placer sur la carte », action `place-fam`, toujours en zone arrondie).
- Infos légales (vue `legal`, fonction `vLegal`, textes dans `LEGAL`) : mentions légales, confidentialité, conditions d'utilisation. Liens en bas de l'onglet Plus et sous le bouton Envoyer de la fiche. Coordonnées de l'éditeur dans la constante `EDITEUR` (SIRET et adresse à compléter). Si les données collectées changent, mettre à jour le texte « Confidentialité ».
- Calculateur de frais (onglet Plus, `vCalc` / `calcOut`) : distance préremplie depuis la fiche (vol d'oiseau × 1,3), carburant seul, économie en se relayant sur la saison.
- Carte : le drapeau et le lien Leaflet sont retirés du crédit (`setPrefix(false)`) ; garder « © OpenStreetMap », obligatoire. En mode placement, bouton « Annuler ».
- Bouton « Voir le trajet » sur les trajets proposés (Familles) : action `route-of`, carte avec le parcours du conducteur (lieu → enfants réservés → chez lui au retour, l'inverse à l'aller) et résumé dans la barre (`S.routeInfo`). Si le conducteur n'a pas placé son point, la barre le signale.
- Confirmation avec le conducteur : après chaque réservation (`book-offer`, `book-live`, `book-once`, `book-rec`), encadré « Réservé ✓ Pensez à confirmer » avec bouton WhatsApp prérempli (`renderBooked`, `confirmMsg`, `waBtn`, état `S.booked`, 2 min). Rappel aussi dans Mes trajets et dans les conditions d'utilisation.
- Enfant à bord / bien arrivé : le conducteur coche chaque passager (`boardCtl`, action `board`) dans Mes trajets (jour même) et dans le panneau « en direct ». Stocké dans la fiche du conducteur : `board: { "<date>_<sessionId>_<a|r>": { <uidPassager>: {s:'in'|'ok', t} } }`, purgé à chaque écriture (jours passés). Le parent voit le statut en bandeau (`myBoard`, `boardLine`) et dans Mes trajets ; bouton WhatsApp « Prévenir » prérempli (`boardMsg`). Pas de notification push.
- Suivi « façon Uber » : voiture animée sur la carte (`drawCars`, `carTo`, couche `CARL`) pour tout conducteur en « go ». Bouton « Suivre la voiture » (`follow`, `followBtn`) dans le bandeau et Mes trajets du parent : carte centrée sur la voiture, trajet restant et durée (OSRM), âge de la position. « À bord » lance automatiquement le partage de position ; le dernier « Bien arrivé » du trajet l'arrête. Position envoyée toutes les 8 s ou 50 m, appli ouverte.
- Invitation d'un parent (action `invite`, Familles / Plus / après inscription) : lien `…/covoit/#g=CODE&by=UID`. Le code est après le `#` (jamais envoyé au serveur) et effacé de l'adresse au démarrage ; `by` est gardé dans `localStorage` (`covoit-by`) et enregistré dans la fiche à sa création (champ `by`), affiché « invité par … ». Le macaron bleu reste posé par l'organisateur. Ne fonctionne pas en mode démo.
- Vidéo de démonstration (`demo.mp4`, 53 s, scénario Pascal / Aïla (jeudi soir), ouverture avec logo, 720×1558, bulles au doigt + voix off VoiceStudio « French Companion » + musique originale générée ; affiche `demo-poster.jpg`) : premier écran de la présentation (`INTRO`, champ `vid`). Exclue du cache du service worker. `renderIntro` ne reconstruit plus la fenêtre si l'écran n'a pas changé (sinon la vidéo se couperait à chaque mise à jour).
- Vidéo de démo `demo-muet.mp4` (53 s, logo d'ouverture + bulles + musique, sans voix ; voix à ajouter plus tard) : précédée d'une animation dessinée de 3 s (voiture, parent, enfant ; SVG + CSS dans `ANIM_SVG`, classes `an-*`), affichée en plein écran au lancement (`renderSplash`, état `S.splash`), en muet à cause des règles des navigateurs, avec boutons « Passer » et « Son ». À la fin ou après « Passer » viennent les fenêtres de présentation (« Bonjour ! »…). Le bouton « ? » relance la vidéo puis la présentation.
- Annuler une réservation : bouton « Annuler » (`unbookBtn`, action `unbook`, enregistre `{k:'none'}` pour ce trajet) dans Familles, la bulle de carte, l'accueil, Mes trajets et l'encadré « Réservé ✓ ».
- L'organisateur peut modifier la fiche de n'importe quelle famille (bouton « Modifier la fiche » dans Familles, action `org-edit`, état `S.editUid`) — utile si un parent n'arrive pas à corriger sa fiche (ex. autre téléphone = autre identifiant).
- Bouton « partager » dans l'en-tête (action `share-link`) : envoie seulement l'adresse courte https://pascal-robotics.fr/athle (dossier `athle/` à la racine du dépôt, qui redirige vers `/covoit/` en gardant le `#` des invitations) (partage du téléphone, sinon copie). Balises Open Graph pour un aperçu WhatsApp propre.
- Version en micro police sous le titre (`APP_VER`, `APP_MAJ`, `APP_NEE`).
- Pastille rouge sur l'onglet Familles (organisateur) : nombre de familles sans macaron bleu.
- Aperçu « voiture en direct » sur l'accueil : simple simulation de démonstration.
- Présentation en plusieurs écrans au démarrage (`INTRO`), écran Confidentialité (`PRIV`).

---

## 4. Données (Firestore)

Tout est sous `g/{hachageDuCode}/` :

| Chemin | Contenu | Qui écrit |
|---|---|---|
| `meta/config` | `{ venues: [{id, name, lat, lon}] }` — les lieux | organisateur |
| `sessions/{id}` | `{ day (0=dim … 6=sam), start "HH:MM", end "HH:MM", venueId, group }` — créneaux hebdomadaires | organisateur |
| `families/{uid}` | fiche famille (voir ci-dessous) | la famille elle-même, ou l'organisateur |
| `feedback/{id}` | `{ text, who, kind, at }` — remarques | tout parent (création) ; lecture/suppression par l'organisateur |

Fiche famille `families/{uid}` (`uid` = identifiant Firebase Auth du parent) :
```
parent, kids, role ('papa'|'maman'|'parent'), phone, email, spot (adresse ou point de RDV),
quartier, lat, lon, approx (position arrondie), seats (places), verified (macaron bleu),
live  : null | { st:'ready'|'go', d:'AAAA-MM-JJ', s:sessionId, r:'a'|'r', n:places, at:horodatage ms, lat, lon }  // ignoré après 3 h
rec   : { "<sessionId>_<a|r>": {k:'offer', n:3} | {k:'need', w:'<uidConducteur>'} }   // chaque semaine
rides : { "<AAAA-MM-JJ>_<sessionId>_<a|r>": {k:'offer'|'need'|'none'|'auto', n, w} } // exceptions datées
updated
```
Règle de calcul (fonction `eff`) : une exception datée (`rides`) l'emporte sur l'habitude (`rec`) ; `none` = annulé ce jour-là ; `auto` = revenir à l'habitude.

Sécurité (`firestore.rules`) : une famille ne peut modifier que sa propre fiche et ne peut pas se donner le macaron `verified` ; seul l'organisateur modifie horaires, lieux, macaron, et lit les remarques.

---

## 5. Repères dans `index.html`

Le JavaScript est dans `<script type="module">`, découpé par commentaires `/* ---------- ... ---------- */` :
- `dates & helpers`, `logique covoiturage` (`eff`, `slotInfo`, `weekSlots`, `orderRoute`, `equity`)
- `écritures` (`saveMine`, `setRide`, `setRec`, `saveConfig`, `saveSession`)
- `géocodage`, `carte` (`initMap`, `drawMap`, `showPop`, `navBtns`)
- `vues` : `vHome`, `vWeek`, `vSlot`, `vMine`, `vFams`, `vFamily` (formulaire), `vNotes`, `vPlus`, `vOrga`, `vGate`
- `aperçu : voiture en direct` (`startCar`, `stopCar`)
- `INTRO` (écrans de présentation), `PRIV` (confidentialité), `renderGo` (fenêtre GO)
- `rendu` (`render`, `TABS`, `ICONS`), `événements` (un seul gestionnaire de clics : attribut `data-act` + `data-v`)
- `mode démonstration` (`startDemo` : données d'exemple), `mode réel (Firebase)` (`startLive`)

Pour ajouter un bouton : mettre `data-act="mon-action"` (et `data-v="..."` si besoin) dans le HTML généré, puis ajouter un `case'mon-action':` dans le gestionnaire de clics.
État global : objet `S` (onglet courant `S.tab`, familles `S.fams`, créneaux `S.sessions`, etc.). Après un changement d'état, appeler `render()`.

---

## 6. Tester avant de publier

Vérifier la syntaxe du JavaScript :
```
python3 -c "import re;h=open('covoit/index.html').read();open('/tmp/m.mjs','w').write(re.findall(r'<script type=\"module\">(.*?)</script>',h,re.S)[0])" && node --check /tmp/m.mjs
```
Essayer en local (mode démonstration) : mettre temporairement `firebase: null` dans `config.js` **sans le committer**, puis `python3 -m http.server` dans `covoit/` et ouvrir `http://localhost:8000/`. Tester en largeur téléphone (environ 390 px).

---

## 7. Ce qu'il ne faut pas faire

- Ne pas toucher aux fichiers hors de `covoit/` ni au fichier `CNAME`.
- Ne pas remettre `firebase: null` dans `config.js` sur `main` (l'appli repasserait en démo pour tout le monde).
- Ne pas changer la façon de calculer le code de groupe (`normCode` / `sha`) : tous les parents perdraient l'accès à leurs données.
- Ne pas supprimer ni renommer des champs de la fiche famille sans migration.
- Ne pas reproduire de logos de marques (Waze, Google…) : utiliser du texte et des couleurs.
- Ne jamais écrire le code du groupe dans le dépôt (il est public).
- Ne pas ajouter de publicité, de pistage ou de service tiers qui recevrait les données des familles sans l'accord de Pascal.

---

## 8. Idées en attente (décidées avec Pascal, pas encore faites)

- Notification par email à chaque inscription (option : service d'envoi gratuit, ou extension Firebase sur l'offre Blaze).
- Masquer les numéros de téléphone sauf entre parents d'un même trajet (demande une nouvelle structure de données).

## V0.64 — groupes privés, suivi de la voiture pour les enfants, activité

- **Groupes privés** (organisateur, onglet Plus › « Créer un nouveau groupe ») : nom + code ; le groupe reprend les horaires et lieux du groupe courant (`S.api.seedGroup`). Lien d'invitation `#g=CODE`. Liste « Mes groupes » (localStorage `covoit-mygroups`) pour passer d'un groupe à l'autre. Nom du groupe dans `meta/config.name`, affiché sur l'accueil.
- **Responsables de groupe** : `meta/config.admins` (uid). `isAdm()` = organisateur ou responsable : horaires, lieux, fiches des familles, macaron. Les remarques et l'activité restent réservées à l'organisateur. Nécessite les nouvelles règles `firestore.rules` (fonction `isAdmin(group)`).
- **Suivi de la voiture** (`followBar`) : grosse carte lisible par un enfant — minutes restantes, distance, barre 🚗 → 🏠, messages « Presque là ! Prépare-toi » (< 1 km) et « Elle est là ! » (< 150 m). Destination : position du téléphone (« 📍 Je suis où ? ») ou domicile de la famille. Alerte « 🔔 M'alerter » : vibration + bip + notification si l'appli est en arrière-plan. Écran maintenu allumé (Wake Lock) pendant le suivi.
- **Lien de suivi** : le conducteur en route a « 📲 Envoyer le lien pour suivre ma voiture » → `#g=CODE&f=UID` ouvre directement le suivi (sans présentation ni inscription).
- **Activité** (organisateur) : collection `g/{groupe}/stats` (compteurs sans position : open, go, arrive avec km/min, follow, share, book). Tableau 7 j / 30 j, histogramme 8 semaines, export CSV.

## V0.71 — mode enfant et vue 3D

- **Mode enfant** (`S.kid`, localStorage `covoit-kid`, lien `#g=CODE&kid=UID_FAMILLE`) : écran plein (`#kid`, `renderKid`) — « Salut Aïla ! », animation d'accueil (même dessin que l'ouverture), carte de suivi en grand, gros boutons « ✋ Je suis prêt ! », « 📞 Appeler » (le conducteur, sinon le parent), « 🎬 L'animation », « 🧪 Essayer une voiture ». Sortie : « 👤 Parent » touché deux fois.
- **Voiture suivie** (`kidTarget`) : la voiture de la famille, ou celle du conducteur chez qui l'enfant est réservé. Destination (`kidDest`) : aller = la maison, retour = le lieu d'entraînement.
- **Vue 3D** (`K3`, three.js 0.160 chargé à la demande depuis jsDelivr) : style « dessin vectoriel » (couleurs à plat, contours noirs), route réelle (itinéraire OSRM) avec maisons et sapins, voiture rouge avec le parent et l'enfant, caméra qui suit, étiquette « Maison » / « Entraînement ». Repli sans 3D si WebGL indisponible.
- **« Je suis prêt ! »** : document `g/{groupe}/pings` lu par le conducteur → bandeau « 👋 Aïla est prête et t'attend ! » + vibration. Nouvelles règles `pings` dans `firestore.rules`.
- Parents : Plus › « 📱 Mode enfant » (envoyer le lien / ouvrir ici).
