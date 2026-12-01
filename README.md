# ClassTrack V2

Frontend Vanilla de gestion des présences universitaires : administrateur, responsable et étudiant. **Aucun backend ni base de données n'est inclus.** Les informations, pointages, permissions et jetons du mode démo ne constituent pas une validation de sécurité.

## Démarrer

Depuis la racine :

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Ouvrir `http://localhost:8000`. La caméra et la géolocalisation nécessitent un contexte sécurisé : HTTPS ou localhost. Installer sur mobile via le menu du navigateur lorsque celui-ci prend en charge l'installation PWA. Les bibliothèques Lucide, Chart.js, QRCode.js et html5-qrcode sont fournies localement dans `assets/vendor/`.

## Comptes de démonstration

Le formulaire permet de préremplir les profils ; le mot de passe commun est **demo1234**.

| Rôle | Email |
| --- | --- |
| Administrateur | admin@classtrack.bj |
| Responsable | responsable@classtrack.bj |
| Étudiant | etudiant@classtrack.bj |

Les modifications de démonstration sont conservées dans `localStorage` sur l'appareil ; la session utilise `sessionStorage` et se termine à la fermeture de l'onglet. Pour réinitialiser les données, supprimer la clé `classtrack-demo-v2` dans les outils du navigateur. Les données sont locales, non partagées entre appareils ou navigateurs. Ne pas y stocker de données réelles.

### Tester le pointage

1. Connectez-vous comme responsable. Dans **Ma position**, utilisez la géolocalisation réelle ou la position **simulée** explicitement proposée en démo. La distance est indicative et ne prouve pas la présence.
2. Dans **Mes séances**, ouvrez une séance, puis allez dans **QR Code**. Le jeton fictif est renouvelé toutes les 20 secondes ; il peut être copié pour tester sur le même navigateur.
3. Déconnectez-vous et connectez-vous comme étudiant dans le même navigateur. Scannez le code ou collez le jeton sur la page scanner avant son expiration. Les données locales n'étant pas partagées, le scan inter-appareils ne fonctionne pas sans serveur.
4. Le pointage n'est accepté que le jour de la séance, à partir de son début et strictement avant sa limite. Jusqu'à la fin de la minute de tolérance incluse : présent ; ensuite : retard. À la limite de pointage, les étudiants sans scan sont marqués absents au prochain rafraîchissement (vérification périodique toutes les 30 secondes) ; la clôture les marque également absents si nécessaire. Pour tester à une autre heure, créez une séance avec des horaires adaptés. Ces calculs sont des simulations ; le serveur doit être la source de vérité et gérer les fuseaux horaires et l'absence à la limite.

## Architecture et future API

- `assets/js/config.js` : `DEMO_MODE` et `API_BASE` centralisés.
- `assets/js/api.js` : seul point d'accès aux données, adaptateurs démo et REST.
- `assets/js/mock-data.js` : jeu initial de démonstration cohérent.
- `assets/js/app.js` : interface, navigation, formulaires, graphiques, GPS et scanner.
- `assets/css/main.css` : système visuel responsive.
- `manifest.json`, `service-worker.js` : installation et cache des seuls actifs publics statiques. Aucune page HTML, réponse API ou jeton n'est mis en cache.

Pour brancher PHP, passer `DEMO_MODE` à `false` et adapter `API_BASE` ainsi que la table `paths` et l'adaptateur `remote()` dans `api.js`. Les fonctions exposées comprennent login/logout, utilisateur courant, dashboard, utilisateurs, classes, séances, localisation, QR, présences, notifications et profil. L'adaptateur attend du JSON, des erreurs `{ "message": "…" }`, et des réponses de succès JSON (ou 204). `getDashboard` doit actuellement renvoyer `{ classes, users, sessions, attendance, notifications, audit }` selon les droits du compte. Les autres endpoints doivent retourner les objets correspondant aux méthodes démo. Adapter ce contrat à l'API réelle, notamment pour que le jeton et la validation de localisation viennent exclusivement du serveur.

**Important :** implémenter côté serveur les sessions sécurisées, CSRF, contrôles d'accès, validation des champs, horloge, calcul des statuts, absence automatique à la limite, gestion concurrente, génération et expiration des jetons QR, validation GPS et journal d'audit. Les contrôles UI ne sont pas une protection. Ne pas utiliser le mot de passe ou les jetons démo en production. En mode API, les fonctionnalités de simulation GPS et de saisie de jeton doivent être désactivées ou adaptées aux politiques du serveur.
