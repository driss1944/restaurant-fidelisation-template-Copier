# Les Habitués — démonstration de fidélisation

Prototype interactif d'un parcours de fidélité destiné aux cafés, bistrots et restaurants indépendants.

## Pages

- `index.html` : présentation du service et aperçu personnalisable.
- `inscription.html` : formulaire de démonstration qui génère un QR code personnel.
- `serveur.html` : ouverture d'une session locale de démonstration, lecture du QR par caméra ou collage du code, validation des visites, progression de fidélité, récompense après 5 visites et historique local.
- `styles.css` : design responsive.
- `app.js` : interactions locales.

## Parcours de test

1. Ouvrir `inscription.html`.
2. Saisir un prénom fictif et le numéro de test exact `+32000000000` (ne pas utiliser de vrai numéro).
3. Cliquer sur « Créer le QR de démonstration ».
4. Ouvrir `serveur.html`, saisir un prénom fictif pour commencer le service.
5. Pour un vrai scan de caméra, afficher le QR client sur un autre écran et autoriser la caméra.
6. Pour tester sur un seul appareil, utiliser « Copier le code de test » sur la page client puis le coller dans « Tester sans deuxième téléphone » sur la page équipe.
7. Vérifier que la visite apparaît dans l'historique local du navigateur de la page équipe.
8. Répéter le scan du même QR (attendre quelques secondes entre les validations) jusqu'à cinq passages : l'avantage de démonstration devient disponible.
9. Cliquer sur « Marquer l'avantage comme utilisé » : le compteur démarre un nouveau cycle de cinq visites.

## Bibliothèques du navigateur

- QRCode.js 1.0.0 pour générer les QR codes (MIT) : https://github.com/davidshimjs/qrcodejs
- @zxing/browser 0.2.1 pour lire les QR codes depuis la caméra (MIT) : https://github.com/zxing-js/browser

Les bibliothèques sont chargées depuis des CDN publics avec des versions épinglées. La caméra nécessite HTTPS et une autorisation explicite du navigateur.

## Limites de cette version

Cette version reste une **démonstration front-end locale**, pas un système commercial :

- La page client accepte uniquement le numéro fictif `+32000000000` ; aucun vrai numéro de téléphone ne doit être saisi.
- Le profil local peut mémoriser le numéro de test et le choix d'accord WhatsApp, mais aucun message WhatsApp n'est envoyé.
- Le QR contient seulement un identifiant aléatoire de démonstration et le prénom fictif.
- Le profil de démonstration est conservé dans le stockage local du navigateur client.
- Les visites et la session démo sont conservées dans le stockage local du navigateur serveur.
- Les données locales ne sont pas synchronisées entre téléphones, ordinateurs ou navigateurs.
- La session du serveur est une simulation locale de quatre heures, pas une authentification.
- Un QR de démonstration peut être copié ou fabriqué ; il ne prouve pas une vraie visite et n'est pas sécurisé.
- Aucun message WhatsApp n'est envoyé : l'API WhatsApp Business n'est pas connectée.
- Google Sheets et n8n ne sont pas connectés à ces pages.
- L'historique ne constitue pas une base de données durable et peut être effacé par le navigateur.
- La règle « avantage après 5 visites » est un simple réglage de démonstration, pas une offre commerciale activée.
- Les statistiques de la page équipe (clients, visites, avantages disponibles) ne comptent que les données stockées sur ce navigateur.

Ne pas utiliser cette version avec de vrais clients, de vrais numéros, des coordonnées réelles ou pour valider des visites réelles. Un adulte responsable devra superviser toute future mise en service avec de vraies données.

## Avant une utilisation professionnelle

Il faudra notamment ajouter un backend, une vraie authentification de l'équipe, des sessions sécurisées, une base de données avec séparation par restaurant, une vérification des QR codes côté serveur, une prévention des doublons, une politique de conservation des données et une gestion vérifiable du consentement WhatsApp, le retrait de l'accord et l'intégration officielle WhatsApp Business. Le nom réel du restaurant devra être clairement indiqué dans le texte de consentement. Les secrets et webhooks devront rester côté serveur, jamais dans le JavaScript public.

Le dépôt GitHub étant public, ne jamais y publier de données personnelles ou de secrets.
