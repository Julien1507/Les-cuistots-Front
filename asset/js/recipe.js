document.addEventListener('DOMContentLoaded', async () => {

  // --- 1. Récupérer l'id dans l'URL (?id=3) ---
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    afficherErreur('Aucune recette spécifiée.');
    return;
  }

  // --- 2. Injecter l'id sur le bouton favoris ---
  const favBtn = document.getElementById('favorite-btn');
  if (favBtn) favBtn.dataset.recipeId = id;
  // Signaler que la recette est chargée (pour script.js)
  document.dispatchEvent(new CustomEvent('recipeReady'));

  // --- 3. Afficher un message de chargement ---
  afficherChargement();

  // --- 4. Appel API ---
  try {
    const res = await fetch(API_URL + '/get_recipe.php?id=' + encodeURIComponent(id));

    if (!res.ok) throw new Error('Erreur serveur (' + res.status + ')');

    const payload = await res.json();

    if (!payload.success || !payload.recipe) {
      throw new Error('Recette introuvable.');
    }

    // --- 5. Extraire les données ---
    const data        = payload.recipe;
    const meta        = data.meta || data;
    const ingredients = data.ingredients || [];
    const steps       = data.steps      || [];

    // --- 6. Remplir les champs ---

    // Titre (aussi dans l'onglet du navigateur)
    const titre = meta.titre || 'Recette sans titre';
    setText('recipe-title', titre);
    document.title = titre + ' — Les Cuistots';

    // Image
    const imgEl = document.getElementById('recipe-image');
    if (imgEl) {
      if (meta.image) {
        imgEl.src = meta.image.startsWith('http') ? meta.image : '../' + meta.image;
      } else {
        imgEl.src = '../asset/images/recettes/default.png';
      }
      imgEl.alt = titre; // toujours renseigner l'alt avec le titre de la recette
    }

    // Description
    setText('recipe-description', meta.description ?? meta.resume ?? '');

    // Auteur
    const auteurNom = [meta.auteur_prenom, meta.auteur_nom]
      .filter(Boolean)
      .join(' ') || meta.auteur_pseudo || '';
    setText('author', auteurNom ? 'Par ' + auteurNom : '');

    // Nutriscore — on masque la ligne si vide
    afficherMeta('nutriscore', meta.nutriscore ? 'Nutriscore : ' + meta.nutriscore : '');

    // Métadonnées — on masque les lignes vides
    afficherSpan('prep-time',      meta.temps_realisation_min ? meta.temps_realisation_min + ' min' : '');
    afficherSpan('cuisine-origin', meta.nom_cuisine  || '');
    afficherSpan('difficulty',     meta.difficulte   || '');
    afficherSpan('category',       meta.nom_categorie || '');

    // Ingrédients
    const ingEl = document.getElementById('ingredients-list');
    if (ingEl) {
      if (ingredients.length === 0) {
        ingEl.innerHTML = '<li>Aucun ingrédient renseigné.</li>';
      } else {
        ingEl.innerHTML = ingredients.map(i => {
          const quantite = i.quantite ? ' — ' + parseFloat(i.quantite) + (i.unite ? ' ' + i.unite : '') : '';
          return '<li>' + i.nom_ingredient + quantite + '</li>';
        }).join('');
      }
    }

    // Étapes
    const stepsEl = document.getElementById('steps-list');
    if (stepsEl) {
      if (steps.length === 0) {
        stepsEl.innerHTML = '<li>Aucune étape renseignée.</li>';
      } else {
        stepsEl.innerHTML = steps.map(s => {
          const duree = s.duree_min ? ' <em>(' + s.duree_min + ' min)</em>' : '';
          return '<li>' + s.description + duree + '</li>';
        }).join('');
      }
    }

    // Signaler que tout est chargé (pour script.js — bouton favoris)
    document.dispatchEvent(new CustomEvent('recipeReady'));

  } catch (err) {
    afficherErreur('Impossible de charger la recette. Réessayez plus tard.');
    console.error(err);
  }

});

// --- Fonctions utilitaires ---

function setText(id, valeur) {
  const el = document.getElementById(id);
  if (el) el.textContent = valeur;
}

function afficherSpan(spanId, valeur) {
  const el = document.getElementById(spanId);
  if (!el) return;
  if (valeur) {
    el.textContent = valeur;
  } else {
    const parent = el.closest('p');
    if (parent) parent.style.display = 'none';
  }
}

function afficherMeta(id, valeur) {
  const el = document.getElementById(id);
  if (!el) return;
  if (valeur) {
    el.textContent = valeur;
  } else {
    el.style.display = 'none';
  }
}

function afficherChargement() {
  const titre = document.getElementById('recipe-title');
  if (titre) titre.textContent = 'Chargement...';
}

function afficherErreur(message) {
  const section = document.getElementById('recipe');
  if (section) {
    section.innerHTML = '<div class="container py-5"><p class="text-danger">' + message + '</p></div>';
  }
}