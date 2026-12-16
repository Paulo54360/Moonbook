# Déclarations de confidentialité pour les stores (Story 9.6)

Cohérentes avec le code de Moonbook (`apps/web` et `apps/api`).

## Apple App Store — Privacy Nutrition Labels
- **Données liées à l'utilisateur** (uniquement si l'auteur choisit de créer un compte) :
  - Coordonnées : adresse e-mail (finalité : fonctionnalité de l'app — authentification et partage d'un Livre).
  - Contenu utilisateur : textes, fiches, cartes et images synchronisés (finalité : fonctionnalité de l'app — synchronisation multi-appareils).
- **Données utilisées pour le suivi (Tracking)** : aucune.
- **Publicité ou analyse marketing tierce** : aucune.
- **Suppression du compte dans l'app** : disponible dans Réglages > Compte > Supprimer mon compte (effacement serveur sous 30 jours, copie locale préservée).

## Google Play — Data safety
- **Collecte de données** : facultative (l'app fonctionne entièrement hors ligne sans compte).
- **Chiffrement en transit** : oui (TLS 1.3 / HTTPS et WSS).
- **Chiffrement au repos** : oui (Azure Postgres Flexible Server et Azure Blob Storage en Europe — France Central).
- **Partage avec des tiers** : aucun (aucune IA, aucune régie publicitaire, aucun SDK d'analyse tiers).
- **Suppression des données** : demande directe depuis l'application dans Réglages > Compte.
