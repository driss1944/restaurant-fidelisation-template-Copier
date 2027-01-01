# Les Habitués — plan de raccordement Supabase + n8n

**État : préparation uniquement. Rien n'est déployé ni activé.**
Ce document concerne des données fictives seulement jusqu'à validation par un adulte responsable.

## Architecture proposée

- Le QR transporte uniquement un jeton opaque aléatoire, jamais le numéro ni le consentement.
- Le navigateur client appelle une fonction serveur pour créer le profil.
- Le navigateur serveur exige une vraie session d'équipe, puis valide la visite côté serveur.
- Les coordonnées, consentements, visites, récompenses et messages restent dans le schéma privé `app_private`.
- Le front-end ne reçoit jamais de clé service_role.
- n8n ne reçoit pas de numéro dans un export JSON ou dans un webhook public non protégé.

## Données et tables

Le fichier `supabase-schema-draft.sql` décrit les tables prévues :

- `restaurants` : configuration par établissement et règles de fidélité.
- `restaurant_members` : appartenance et rôles des membres de l'équipe.
- `customers` : prénom, numéro E.164, jeton QR haché et état du consentement WhatsApp.
- `customer_consent_events` : historique opt-in / opt-out.
- `visits` : visites confirmées par un membre autorisé.
- `rewards` : récompenses et cycles.
- `whatsapp_outbox` : messages à préparer, en mode simulation par défaut.

Le schéma est privé, RLS est activé et aucun accès navigateur n'est accordé. Le SQL n'a pas été exécuté.

## Fonctions serveur à construire

1. `customer-signup` : inscription, validation du numéro, consentement facultatif, génération du jeton QR et stockage de son empreinte. Protection anti-abus indispensable.
2. `staff-lookup-qr` : lecture du jeton QR pour un serveur connecté, limité à son établissement.
3. `staff-confirm-visit` : contrôle du doublon, enregistrement de la visite, calcul de récompense.
4. `withdraw-whatsapp-consent` : retrait du consentement, blocage immédiat des futurs messages et journalisation.
5. `prepare-whatsapp-recalls` : préparation de messages candidats après la période d'inactivité. Endpoint interne authentifié pour n8n.

Aucune de ces fonctions n'est déployée.

## Workflow n8n à intégrer après réception de l'export JSON

Le workflow actuel doit être adapté sur une copie, en conservant ses nœuds tant qu'ils restent nécessaires :

1. **Déclencheur planifié** — une fois par jour.
2. **Récupération des candidats** — appel sécurisé à `prepare-whatsapp-recalls`.
3. **Contrôle du consentement** — accord WhatsApp actif, pas de retrait, numéro valide.
4. **Contrôle de fréquence** — dernière visite au-delà du délai configuré et pas de relance récente.
5. **Préparation du message** — modèle approuvé, nom de l'établissement et paramètres de personnalisation.
6. **Simulation** — enregistrer un message en `draft` / `dry_run=true`; aucun envoi.
7. **Suivi** — enregistrer les états et identifiants du fournisseur si, plus tard, l'envoi est autorisé.

Avant tout envoi réel, n8n doit revérifier le consentement juste avant l'action d'envoi. Les demandes d'arrêt doivent immédiatement bloquer les relances. Les messages initiés par l'entreprise hors de la fenêtre de service WhatsApp doivent utiliser un modèle approuvé par Meta.

## Ce qu'il faut encore fournir ou configurer

- Un projet Supabase existant ou la validation adulte de l'organisation et du coût avant d'en créer un.
- L'export JSON actuel du workflow n8n pour modifier une copie plutôt que reconstruire.
- Le nom exact de l'établissement à afficher dans le texte de consentement.
- Plus tard seulement : compte WhatsApp Business Platform, modèle approuvé et identifiants stockés dans les Credentials n8n (jamais dans GitHub).

## Règles de sécurité

- Ne jamais utiliser de vrais numéros dans la démonstration.
- Ne jamais mettre de clés Supabase ou Meta dans le dépôt.
- Ne jamais utiliser la clé `service_role` dans JavaScript public.
- Ne jamais envoyer un message si l'accord est absent, retiré ou incertain.
- Ne pas activer ni publier le workflow sans revue, test explicitement demandé et autorisation appropriée.
