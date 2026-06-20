# Flavoria

Projet web de recettes composé de deux parties:
- un front-end dans ce dépôt pour l'interface utilisateur
- un back-end PHP séparé pour l'API et la base de données

## Présentation

L'application permet de consulter des recettes, de créer un compte, de se connecter, puis d'ajouter et gérer ses propres recettes.

Le front communique avec l'API PHP via `asset/js/config.js`:
- API: `http://cuistots-backend/api`
- pages front: `http://cuistots-front/pages`

## Parcours d'inscription et de connexion

1. L'utilisateur remplit le formulaire d'inscription.
2. Le front envoie les données à l'API `register.php`.
3. En cas de succès, l'utilisateur est redirigé vers la page de connexion.
4. Le formulaire de connexion appelle `login.php`.
5. Si l'authentification réussit, le token est enregistré dans le `localStorage`.

Ce token est ensuite réutilisé pour les actions protégées.

## Parcours d'ajout de recette

La création d'une recette suit le même principe:

1. L'utilisateur doit être connecté.
2. Le formulaire charge les cuisines, les catégories et la liste des ingrédients.
3. L'utilisateur renseigne les informations générales, les ingrédients, les étapes et éventuellement une image.
4. Le front envoie un `FormData` vers `add_recipe.php` avec le token dans l'en-tête `Authorization`.
5. Après validation, l'API crée la recette puis enregistre les ingrédients et les étapes associés.

Le formulaire conserve aussi un brouillon local pour éviter de perdre la saisie pendant la rédaction.

## Installation locale

Le projet est prévu pour un environnement WAMP / Apache / PHP / MySQL.

1. Placer les deux dossiers du projet dans `c:\wamp64\www\`.
2. Importer la base de données depuis `flavoria.sql` côté back-end.
3. Vérifier la connexion SQL dans `Lescuistots-Backend/db.php`.
4. Créer ou adapter `Les-cuistots-Front/asset/js/config.js` en local pour pointer vers le bon back-end. Ce fichier est ignoré par Git, donc il peut être absent après un clone.
5. Ouvrir les pages front dans le navigateur.

## Configuration locale

Certains fichiers sont volontairement non versionnés pour garder une configuration locale simple:

- `asset/js/config.js` contient les URLs de l'API et du front
- `.gitignore` exclut ce fichier pour éviter de commiter une URL spécifique à un environnement

Après un clone, il faut vérifier que `config.js` existe bien et qu'il pointe vers le bon back-end.

## Structure du front

- `pages/` contient les pages HTML
- `asset/js/` contient la logique métier côté navigateur
- `asset/css/` contient les styles
- `components/` contient les éléments partagés comme l'en-tête et le pied de page
