// Réglages de l'appli Covoit' Athlé Laval.
// Tant que "firebase" vaut null, l'appli tourne en mode démonstration (familles d'exemple, rien n'est enregistré).
// Pour la brancher : créer un projet Firebase (gratuit), puis coller ici l'objet de configuration web
// donné par la console Firebase (Paramètres du projet > Vos applications > Configuration du SDK).
window.COVOIT_CONFIG = {
  firebase: null,
  // Exemple :
  // firebase: { apiKey: "AIza...", authDomain: "covoit-athle.firebaseapp.com", projectId: "covoit-athle", appId: "1:123:web:abc" },

  // Adresse du compte organisateur (créé dans Firebase > Authentication). Seul ce compte peut saisir les horaires.
  orgEmail: "pgautier@pascal-robotics.fr"
};
