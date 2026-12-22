# Flavoria — démo statique

Démo front-end préparée pour GitHub Pages à partir du projet scolaire Les Cuistots.

## Ouvrir la démo

Le point d’entrée est `index.html`. Le site affiche l’accueil, une liste de recettes et leurs fiches avec des données d’exemple. Une recherche de recettes est simulée côté navigateur.

## Ce qui fonctionne dans cette version

- Navigation entre l’accueil, la liste et les fiches de recettes
- Recherche locale parmi les recettes d’exemple
- Ajustement du nombre de portions sur une fiche
- Affichage des images et de la mise en page responsive

## Limites de la démo

Cette version est statique : elle n’utilise ni PHP ni la base de données du projet. Les données visibles sont des exemples. La connexion, l’inscription, l’administration et l’envoi de formulaires nécessitent le backend et restent désactivés.

## Publier avec GitHub Pages

Ce dossier est prêt à être utilisé comme source de publication `/docs` dans le dépôt `Les-cuistots-Front`.

1. Ajouter et pousser le dossier `docs` sur GitHub.
2. Dans le dépôt, ouvrir **Settings → Pages**.
3. Choisir **Deploy from a branch**, la branche `main` et le dossier `/docs`, puis enregistrer.
4. Ajouter le lien de la démo et le lien du code dans le CV.

Le dépôt de démo ne contient pas le backend, les exports SQL, les journaux ni les identifiants de connexion.
