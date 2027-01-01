# Les Habitués — fidélisation pour restaurants

Site de présentation d'un modèle de carte de fidélité digitale destiné aux cafés, bistrots et restaurants indépendants.

## Direction visuelle

- Photographies d'ambiance et d'équipe de café (crédits visibles sur la page : Ánh Đặng et Anthony Dalesandro / Pexels).
- Palette papier, encre, rouge tomate et jaune beurre.
- Titres éditoriaux, illustrations dessinées à la main en SVG.
- Aperçu neutre de carte : nom, identité et récompense à définir avec chaque restaurant.
- Personnalisation locale du nom du restaurant dans l'aperçu de carte.

## Pages

- `index.html` : présentation B2B du service et aperçu personnalisable.
- `inscription.html` : exemple de formulaire côté client.
- `serveur.html` : aperçu de l'espace équipe.
- `styles.css` : identité visuelle et mise en page responsive.
- `app.js` : interactions de démonstration locales.

## Transparence sur les exemples

- Aucun témoignage client ni résultat commercial n'est présenté.
- La carte affichée est un aperçu neutre à personnaliser avec chaque restaurant.
- Les photographies sont des images d'ambiance Pexels de Ánh Đặng et Anthony Dalesandro ; elles ne constituent pas des témoignages clients.

## État fonctionnel

- Navigation entre pages : présente.
- Formulaire de personnalisation du nom : fonctionne localement dans le navigateur seulement.
- Formulaire client : confirmation locale uniquement, aucune transmission ni sauvegarde.
- QR personnel : pas encore généré ni vérifié.
- Caméra du serveur : pas encore activée.
- Authentification équipe et session persistante : pas encore implémentées.
- Google Sheets et n8n : pas encore connectés à ces pages.
- Aucun e-mail n'est envoyé.

Ne pas utiliser ce site pour collecter de vraies données ou enregistrer de vraies visites tant qu'un backend et les contrôles de sécurité nécessaires ne sont pas configurés.

## Étapes avant mise en service

1. Ajouter un backend pour l'inscription, les identifiants QR et la validation des visites.
2. Mettre en place une authentification équipe et une session sécurisée.
3. Vérifier les visites côté serveur, limiter les doublons et journaliser les validations.
4. Relier le backend à une base de données séparée par restaurant.
5. Connecter n8n via des secrets conservés uniquement côté serveur.
6. Gérer les consentements et leur retrait.
7. Tester les droits d'accès et la protection des données avant toute utilisation réelle.

## Sécurité

- Le dépôt est public : ne jamais y mettre des données clients réelles.
- Ne jamais exposer de mots de passe, jetons API, webhooks secrets ou identifiants de service dans le code du navigateur.
- GitHub Pages héberge les fichiers statiques mais ne fournit ni authentification ni backend.
- La page serveur reste une maquette publique, non sécurisée.

## Personnalisation commerciale

Le nom du restaurant, le logo, les couleurs, les textes, les récompenses et les paramètres de fidélité devront être regroupés dans une configuration propre à chaque établissement. Chaque restaurant devra disposer de données et de comptes séparés.

Prototype éducatif — données fictives uniquement.
