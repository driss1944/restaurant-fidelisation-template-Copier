# Les Habitués — modèle de fidélité pour restaurants

Un prototype de présentation pour un programme de fidélité pensé pour les cafés, bistrots et restaurants indépendants.

## Direction artistique

La version actuelle reprend les codes d'une carte de maison et d'un imprimé de bistrot : papier chaud, encre sombre, rouge tomate, jaune beurre, typographie éditoriale et détails inspirés des tickets et cartes imprimées. L'objectif est d'éviter l'apparence d'un tableau de bord générique.

## Pages

- `index.html` : présentation du parcours.
- `inscription.html` : formulaire de démonstration côté client.
- `serveur.html` : aperçu de l'espace équipe.
- `styles.css` : identité visuelle et responsive.
- `app.js` : confirmation locale du formulaire.

## Ce qui fonctionne dans cette version

- Navigation entre les pages.
- Mise en page adaptée aux mobiles et ordinateurs.
- Formulaire de démonstration qui affiche une confirmation locale.
- Aperçu visuel du parcours client et de l'espace équipe.

## Ce qui n'est PAS encore fonctionnel

- Aucun formulaire n'envoie de données.
- Aucune donnée client n'est enregistrée.
- Aucun véritable QR code personnel n'est généré ou vérifié.
- La caméra du téléphone n'est pas activée.
- L'espace équipe n'a pas d'authentification ni de session.
- Google Sheets et n8n ne sont pas connectés à ces pages.
- Aucun e-mail n'est envoyé.

Cette version est uniquement une maquette. Ne pas l'utiliser dans un restaurant avec de vraies coordonnées ou de vrais clients.

## Étapes techniques avant toute mise en service

1. Choisir et configurer un backend pour les inscriptions, les QR codes et la validation des visites.
2. Générer des identifiants aléatoires opaques pour les QR codes, sans y placer d'adresse e-mail ni de donnée personnelle.
3. Mettre en place une authentification équipe avec sessions sécurisées, expiration et déconnexion.
4. Faire vérifier chaque visite côté serveur et demander une confirmation de l'équipe.
5. Stocker les secrets, clés API et webhooks uniquement côté serveur.
6. Connecter le backend à une base de données propre à chaque restaurant, puis à n8n.
7. Prévoir l'enregistrement du consentement marketing et son retrait.
8. Tester les droits d'accès, les doublons, les abus et la sécurité avant tout lancement.

## Confidentialité et sécurité

- Le dépôt étant public, ne jamais y ajouter de données réelles de clients.
- Ne jamais exposer de mot de passe, jeton, clé API, URL de webhook secrète ou identifiant de service dans le code du navigateur.
- GitHub Pages héberge des fichiers statiques ; il ne fournit pas à lui seul l'authentification ni le backend nécessaires.
- La page équipe actuelle est publique et non protégée : elle ne doit pas être utilisée comme outil opérationnel.
- Les fonctionnalités de traitement de données doivent être revues et validées par un adulte responsable avant une utilisation réelle.

## Personnalisation

Le nom, le logo, les couleurs, les textes et les récompenses pourront être placés dans une configuration propre à chaque établissement. Chaque restaurant devra disposer d'un espace de données et de comptes séparés.

Prototype éducatif — données fictives uniquement.
