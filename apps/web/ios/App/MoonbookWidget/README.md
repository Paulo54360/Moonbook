# Widget iOS « Note rapide »

Le code est prêt ; l'ajout de la cible se fait une fois dans Xcode (le fichier projet ne se modifie pas à la main) :

1. `pnpm --filter @moonbook/web cap:ios` puis, dans Xcode : File › New › Target › Widget Extension, nom `MoonbookWidget`, sans « Include Configuration App Intent ».
2. Remplacer le fichier Swift généré par `MoonbookWidget.swift` de ce dossier.
3. Toucher le widget ouvre `moonbook://note`, que l'app gère déjà (`src/native/bootstrap.ts`).

Sur iOS, un widget ne peut pas recevoir de saisie : il ouvre l'app sur une note vide, clavier ouvert.
