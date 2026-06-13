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
    // Stocker les ingrédients avec leurs données nutritionnelles
    window._recipeIngredients   = ingredients;
    window._recipePortionsBase  = meta.nb_personnes || 4;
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
            <span class="ing-nom">${i.nom_ingredient}</span>
            <span class="ing-qty"><span data-role="quantite">${q || ''}</span>${unite}</span>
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

  // ← ligne ajoutée : recalculer la nutrition à chaque changement de portions
  calculerEtAfficherNutrition(portionsActuel);
}

function formater(n) {
  if (n === 0) return '0';
  if (Number.isInteger(n)) return String(n);
  return n % 1 < 0.05 ? Math.round(n).toString() : n.toFixed(1);
}

function calculerEtAfficherNutrition(portions) {
    const ingredients  = window._recipeIngredients  || [];
    const portionsBase = window._recipePortionsBase || 4;

    // Les unités pour lesquelles on peut calculer (basées sur 100g ou 100ml)
    const unitesGrammes = ['g', 'kg', 'ml', 'cl', 'l'];

    let totaux = {
        kcal: 0, mg: 0, gluc: 0, fibres: 0, prot: 0, sel: 0
    };
    let auMoinsUnCalculable = false;

    ingredients.forEach(ing => {
        const unite = (ing.unite || '').toLowerCase();
        if (!unitesGrammes.includes(unite)) return; // on ignore les unités non calculables

        // Convertir la quantité en grammes
        let qBase = parseFloat(ing.quantite) || 0;
        if (unite === 'kg') qBase *= 1000;
        if (unite === 'cl') qBase *= 10;   // 1 cl ≈ 10 ml (eau), approximation
        if (unite === 'l')  qBase *= 1000;
        // g et ml restent tels quels

        // Ajuster selon les portions actuelles vs portions de base
        const q = qBase * (portions / portionsBase);

        // Calcul : valeur_pour_100g * quantite_en_g / 100
        const calc = (valeur100g) => {
            if (valeur100g === null || valeur100g === undefined) return 0;
            return parseFloat(valeur100g) * q / 100;
        };

        totaux.kcal   += calc(ing.energie_kcal_100g);
        totaux.mg     += calc(ing.matieres_grasses_100g);
        totaux.gluc   += calc(ing.glucides_100g);
        totaux.fibres += calc(ing.fibres_100g);
        totaux.prot   += calc(ing.proteines_100g);
        totaux.sel    += calc(ing.sel_100g);
        auMoinsUnCalculable = true;
    });

    // Afficher le bloc seulement s'il y a au moins un ingrédient calculable
    const bloc = document.getElementById('nutrition-block');
    if (!bloc) return;
    bloc.style.display = auMoinsUnCalculable ? '' : 'none';

    // Mettre à jour le label
    const label = document.getElementById('nutrition-label');
    if (label) label.textContent = `pour ${portions} personne${portions > 1 ? 's' : ''}`;

    // Helper pour formater les chiffres
    const fmt = (val, unite) => val > 0 ? val.toFixed(1) + ' ' + unite : '—';

    // Totaux (pour toute la recette, portions actuelles)
    document.getElementById('nut-kcal-total').textContent   = fmt(totaux.kcal,   'kcal');
    document.getElementById('nut-mg-total').textContent     = fmt(totaux.mg,     'g');
    document.getElementById('nut-gluc-total').textContent   = fmt(totaux.gluc,   'g');
    document.getElementById('nut-fibres-total').textContent = fmt(totaux.fibres, 'g');
    document.getElementById('nut-prot-total').textContent   = fmt(totaux.prot,   'g');
    document.getElementById('nut-sel-total').textContent    = fmt(totaux.sel,    'g');

    // Par personne
    document.getElementById('nut-kcal-portion').textContent   = fmt(totaux.kcal   / portions, 'kcal');
    document.getElementById('nut-mg-portion').textContent     = fmt(totaux.mg     / portions, 'g');
    document.getElementById('nut-gluc-portion').textContent   = fmt(totaux.gluc   / portions, 'g');
    document.getElementById('nut-fibres-portion').textContent = fmt(totaux.fibres / portions, 'g');
    document.getElementById('nut-prot-portion').textContent   = fmt(totaux.prot   / portions, 'g');
    document.getElementById('nut-sel-portion').textContent    = fmt(totaux.sel    / portions, 'g');
}