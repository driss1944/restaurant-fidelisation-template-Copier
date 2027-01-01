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
2. Saisir un prénom fictif, une adresse se terminant par `@example.com` et le numéro de test exact `+32000000000` (ne pas utiliser de vraies coordonnées). Les deux cases WhatsApp sont facultatives et indépendantes : notifications de fidélité d'une part, offres promotionnelles d'autre part.
3. Cliquer sur « Créer le QR de démonstration ».
4. Ouvrir `serveur.html`, saisir un prénom fictif pour commencer le service.
5. Pour un vrai scan de caméra, afficher le QR client sur un autre écran et autoriser la caméra.
6. Pour tester sur un seul appareil, utiliser « Copier le code de test » sur la page client puis le coller dans « Tester sans deuxième téléphone » sur la page équipe.
7. Vérifier que la visite apparaît dans l'historique local du navigateur de la page équipe.
8. Répéter le scan du même QR (attendre quelques secondes entre les validations) jusqu'à cinq passages : l'avantage de démonstration devient disponible.
9. Cliquer sur « Marquer l'avantage comme utilisé » : le compteur démarre un nouveau cycle de cinq visites.

## Connexion n8n — mode test uniquement

Le site envoie maintenant deux événements fictifs au Webhook de test du workflow V3 :

- `signup` après la création d'une carte client ;
- `visit` après la validation d'une visite par le serveur.

Le point d'entrée de test est configuré dans `app.js` vers l'instance n8n déjà utilisée dans ce prototype. Le workflow export V3 utilise le chemin `les-habitues-site-events-20270101` et limite le CORS à `https://driss1944.github.io`.

### Procédure de test manuel

1. Importer `Fidelisation_restaurant_WhatsApp_DEMO_v3_test_webhook_inactive.json` comme une copie distincte dans n8n.
2. Laisser le workflow inactif.
3. Ouvrir le nœud `Webhook site — inscription et visite (TEST)` et cliquer sur `Listen for test event`.
4. Dans le formulaire client du site, créer un profil fictif avec le numéro de test exact `+32000000000`.
5. Vérifier dans l'exécution n8n que l'événement `signup` suit la branche inscription et alimente Google Sheets.
6. Réactiver l'écoute de test du Webhook si nécessaire, puis valider une visite fictive depuis la page serveur.
7. Vérifier que la branche visite lit le client par `client_id`, met à jour le compteur et prépare un message WhatsApp en simulation.

Le Webhook de test n'est disponible que pendant l'écoute temporaire dans l'éditeur n8n. La réponse HTTP confirme que l'événement a été accepté par le point d'entrée ; elle ne garantit pas à elle seule que tous les nœuds en aval ont terminé.

### Limites de sécurité

- Le site public appelle directement l'URL de test ; ce raccordement sert uniquement aux données fictives.
- Le numéro est strictement limité à `+32000000000` dans la branche d'inscription de démonstration.
- N'ajouter aucun vrai numéro, donnée client ou secret dans GitHub.
- Aucun nœud n'envoie réellement de WhatsApp : les messages sont préparés en simulation.
- Le workflow demeure inactif ; l'URL de production n'est pas utilisée.
- Pour un futur usage professionnel, un backend intermédiaire authentifié devra remplacer l'appel direct depuis le navigateur et un adulte responsable devra superviser la configuration des comptes, des données et des messages.

## Bibliothèques du navigateur

- QRCode.js 1.0.0 pour générer les QR codes (MIT) : https://github.com/davidshimjs/qrcodejs
- @zxing/browser 0.2.1 pour lire les QR codes depuis la caméra (MIT) : https://github.com/zxing-js/browser

Les bibliothèques sont chargées depuis des CDN publics avec des versions épinglées. La caméra nécessite HTTPS et une autorisation explicite du navigateur.

## Limites de cette version

Cette version reste une **démonstration front-end locale**, pas un système commercial :

- La page client demande une adresse e-mail fictive finissant par `@example.com` et accepte uniquement le numéro fictif `+32000000000` ; aucune vraie coordonnée ne doit être saisie.
- L'événement `signup` transmet ces deux champs au Webhook de test ; la branche n8n V4 les valide et mappe l'e-mail dans Google Sheets.
- Le profil local peut mémoriser deux choix séparés : consentement aux notifications de fidélité et consentement aux offres marketing WhatsApp.
- Le formulaire transmet au webhook de test les deux choix, leurs dates lorsqu'ils sont accordés, les états de retrait initiaux, la source du choix et la version du texte présenté. Le champ historique `consentement_whatsapp` reste temporairement égal au choix « notifications de fidélité » pour compatibilité avec le workflow de démonstration actuel.
- Aucun message WhatsApp n'est envoyé.
- Le QR contient seulement un identifiant aléatoire de démonstration et le prénom fictif.
- Le profil de démonstration est conservé dans le stockage local du navigateur client.
- Les visites et la session démo sont conservées dans le stockage local du navigateur serveur.
- Les données locales ne sont pas synchronisées entre téléphones, ordinateurs ou navigateurs.
- La session du serveur est une simulation locale de quatre heures, pas une authentification.
- Un QR de démonstration peut être copié ou fabriqué ; il ne prouve pas une vraie visite et n'est pas sécurisé.
- Aucun message WhatsApp n'est envoyé : l'API WhatsApp Business n'est pas connectée.
- Google Sheets et n8n sont raccordés en mode test uniquement ; voir la section « Connexion n8n ». Le traitement dépend de l'écoute temporaire du Webhook.
- L'historique ne constitue pas une base de données durable et peut être effacé par le navigateur.
- La règle « avantage après 5 visites » est un simple réglage de démonstration, pas une offre commerciale activée.
- Les statistiques de la page équipe (clients, visites, avantages disponibles) ne comptent que les données stockées sur ce navigateur.

Ne pas utiliser cette version avec de vrais clients, de vrais numéros, des coordonnées réelles ou pour valider des visites réelles. Un adulte responsable devra superviser toute future mise en service avec de vraies données.

## Avant une utilisation professionnelle

Il faudra notamment ajouter un backend, une vraie authentification de l'équipe, des sessions sécurisées, une base de données avec séparation par restaurant, une vérification des QR codes côté serveur, une prévention des doublons, une politique de conservation des données et une gestion vérifiable du consentement WhatsApp, le retrait de l'accord et l'intégration officielle WhatsApp Business. Le nom réel du restaurant devra être clairement indiqué dans le texte de consentement. Les secrets et webhooks devront rester côté serveur, jamais dans le JavaScript public.

Le dépôt GitHub étant public, ne jamais y publier de données personnelles ou de secrets.
