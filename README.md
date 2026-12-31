# Fidélio — modèle de fidélisation pour restaurants

Prototype de démonstration d'un programme de fidélité par QR code.

## Pages présentes

- `index.html` : présentation du système.
- `inscription.html` : maquette du formulaire d'inscription client.
- `serveur.html` : maquette de l'espace équipe et du scanner.
- `styles.css` : styles communs et mise en page responsive.
- `app.js` : comportement local du formulaire de démonstration.

## État actuel

Cette version est une **maquette front-end uniquement** :

- le formulaire affiche une confirmation de démonstration ;
- aucune information saisie n'est envoyée ou stockée ;
- aucun QR code client réel n'est émis ;
- la caméra n'est pas activée ;
- l'espace équipe n'a pas encore d'authentification ;
- aucune connexion à Google Sheets ou n8n n'est configurée.

Ne pas utiliser ce prototype pour traiter les données de vrais clients.

## Architecture envisagée pour une version fonctionnelle

1. Héberger les pages publiques en HTTPS.
2. Ajouter un service backend pour créer et vérifier des identifiants QR aléatoires.
3. Ajouter une authentification de l'équipe avec sessions sécurisées (connexion au début du service, sans reconnexion entre chaque scan).
4. Faire valider chaque visite par le serveur avant de mettre à jour la base de données.
5. Relier le backend à une base de données et à n8n via des accès conservés côté serveur.
6. Ajouter la gestion du consentement, du retrait du consentement et de la durée de conservation.

## Sécurité — règles à respecter

- Ne jamais mettre de mot de passe, jeton API, clé privée, identifiant Google ou secret n8n dans les fichiers front-end.
- Ne jamais placer de vraies données clients dans ce dépôt GitHub public.
- Ne pas considérer un QR code comme preuve suffisante de visite sans validation côté serveur / équipe.
- Ne pas déployer la page équipe comme un outil réel avant l'ajout et la vérification de l'authentification.
- Toute connexion à Google Sheets ou n8n doit passer par un backend sécurisé ; aucun webhook secret ne doit apparaître dans le navigateur.

## Personnalisation par restaurant

Les éléments de marque (nom, logo, couleurs, textes et avantages) devront être regroupés dans une configuration distincte. Chaque restaurant devra avoir un espace de données séparé et des comptes équipe isolés.

## Hébergement de démonstration

GitHub Pages peut servir les pages statiques du prototype en HTTPS. Il ne fournit pas à lui seul l'authentification, la base de données ni le backend nécessaires à la version opérationnelle.

---
Prototype éducatif — données fictives uniquement.
