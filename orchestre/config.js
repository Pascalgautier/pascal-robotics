// Réglages de l'appli Covoit' Orchestre (même projet Firebase que Covoit' Athlé, données séparées : chemin g/{sha256('orch:'+CODE)}).
// Tant que "firebase" vaut null, l'appli tourne en mode démonstration (familles d'exemple, rien n'est enregistré).
// Pour la brancher : créer un projet Firebase (gratuit), puis coller ici l'objet de configuration web
// donné par la console Firebase (Paramètres du projet > Vos applications > Configuration du SDK).
window.COVOIT_CONFIG = {
  firebase: {
    apiKey: "AIzaSyB-bRsJq0Quh-76aN_PdwP9sV72Mge_LvQ",
    authDomain: "covoit-athle.firebaseapp.com",
    projectId: "covoit-athle",
    storageBucket: "covoit-athle.firebasestorage.app",
    messagingSenderId: "56819108978",
    appId: "1:56819108978:web:c70d0c08d30e21a4e946eb"
  },
  // Exemple :
  // firebase: { apiKey: "AIza...", authDomain: "covoit-athle.firebaseapp.com", projectId: "covoit-athle", appId: "1:123:web:abc" },

  // Adresse du compte organisateur (créé dans Firebase > Authentication). Seul ce compte peut saisir les horaires.
  orgEmail: "pgautier@pascal-robotics.fr",

  // Sujet ntfy (https://ntfy.sh) pour prévenir l'organisateur : nouvelle inscription, nouvelle remarque.
  // Aucune donnée personnelle n'est envoyée dans ces notifications.
  notifyTopic: "covoit-orchestre-5d1e83a2c47b9f06"
};
