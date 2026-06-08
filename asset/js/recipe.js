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
      imgEl.alt = titre;
    }

    // Description
    setText('recipe-description', meta.description ?? meta.resume ?? '');

    // Auteur
    const auteurNom = [meta.auteur_prenom, meta.auteur_nom]
      .filter(Boolean)
      .join(' ') || meta.auteur_pseudo || '';
    setText('author', auteurNom ? 'Par ' + auteurNom : '');

    // Nutriscore
    afficherMeta('nutriscore', meta.nutriscore ? 'Nutriscore : ' + meta.nutriscore : '');

    // Métadonnées
    afficherSpan('prep-time',      meta.temps_realisation_min ? meta.temps_realisation_min + ' min' : '');
    afficherSpan('cuisine-origin', meta.nom_cuisine   || '');
    afficherSpan('difficulty',     meta.difficulte    || '');
    afficherSpan('category',       meta.nom_categorie || '');

    // Ingrédients
    const ingEl = document.getElementById('ingredients-list');
    if (ingEl) {
      if (ingredients.length === 0) {
        ingEl.innerHTML = '<li>Aucun ingrédient renseigné.</li>';
      } else {
        ingEl.innerHTML = ingredients.map(i => {
          const q     = parseFloat(i.quantite) || 0;
          const unite = i.unite ? ' ' + i.unite : '';
          return `<li data-quantite-base="${q}">
            <span data-role="quantite">${q || ''}</span>${unite}
            ${i.nom_ingredient}
          </li>`;
        }).join('');
      }
    }

    // Initialiser le widget portions après avoir rempli la liste
    window.initPortions(meta.nb_personnes || 4);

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

  // --- Listeners portions (ici car le DOM est garanti prêt) ---
  const btnMoins = document.getElementById('portions-moins');
  const btnPlus  = document.getElementById('portions-plus');

  if (btnMoins) {
    btnMoins.addEventListener('click', () => {
      if (portionsActuel > 1) { portionsActuel--; render(); }
    });
  }
  if (btnPlus) {
    btnPlus.addEventListener('click', () => {
      portionsActuel++; render();
    });
  }

});

// =====================================================
// Fonctions utilitaires DOM
// =====================================================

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

// =====================================================
// Gestion des portions
// (variables et fonctions en portée globale pour que
//  initPortions soit accessible depuis n'importe où)
// =====================================================

let portionsBase   = 4;
let portionsActuel = 4;

window.initPortions = function(base) {
  portionsBase   = parseInt(base) || 4;
  portionsActuel = portionsBase;
  render();
};

function render() {
  const ratio    = portionsActuel / portionsBase;
  const spanActuel = document.getElementById('portions-actuel');
  const label      = document.getElementById('portions-label');
  const btnMoins   = document.getElementById('portions-moins');

  if (spanActuel) spanActuel.textContent = portionsActuel;

  if (label) {
    if (portionsActuel === portionsBase) {
      label.textContent = 'recette de base';
    } else {
      label.textContent = `× ${ratio.toFixed(1).replace('.0', '')} par rapport à la base`;
    }
  }

  // Recalculer les quantités affichées
  document.querySelectorAll('[data-quantite-base]').forEach(el => {
    const base = parseFloat(el.dataset.quantiteBase) || 0;
    const span = el.querySelector('[data-role="quantite"]');
    if (span) span.textContent = formater(base * ratio);
  });

  if (btnMoins) btnMoins.disabled = portionsActuel <= 1;
}

function formater(n) {
  if (n === 0) return '0';
  if (Number.isInteger(n)) return String(n);
  return n % 1 < 0.05 ? Math.round(n).toString() : n.toFixed(1);
}