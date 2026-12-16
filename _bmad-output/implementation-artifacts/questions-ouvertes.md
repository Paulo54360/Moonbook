# Questions ouvertes (à trancher par Paulo)

## Comptes et accès
- Abonnement : paliers, prix, fournisseur de paiement (Epic 9).
- Comptes développeur Apple et Google Play.
- Création du dépôt GitHub et premiers commits (rien n'a été commité).
- Souscription Azure et identifiants : rien n'a été appliqué (`terraform validate` seulement).
- Locataire Entra External ID avec Google/Apple : non testé. Permission Graph pour supprimer une identité.

## Environnement local
- SDK Android absent : build Android non vérifié.
- Xcode demande `sudo xcodebuild -runFirstLaunch` : build iOS non vérifié. La cible widget iOS est à ajouter à la main dans Xcode.

## Produit
- Redirection OIDC native (schéma personnalisé + @capacitor/browser) non faite.
- Impression PDF dans Capacitor iOS ; HEIC selon les navigateurs.
- Carte réelle : source des PMTiles (actuellement importées par l'auteur).
- Le widget Android ne permet pas la saisie directe : il ouvre l'app.
- La dictée native ne peut pas imposer la reconnaissance sur l'appareil : demande de consentement affichée.
- Seuil du test de charge (Story 7.5).

## Hygiène
- GUID des rôles Azure dans la condition ABAC (`infra/bootstrap`) à revérifier avant apply.
- Actions GitHub épinglées par tag, pas par SHA ; images Docker non épinglées par digest.
- Version de la gem fastlane non vérifiée ; devDependencies racine en « latest ».
- Les trois `envs/*/main.tf` sont quasi identiques (factorisation possible).
