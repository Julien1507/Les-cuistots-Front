document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    const recipeSection = document.getElementById('recipe');
    if (recipeSection) recipeSection.textContent = 'Aucune recette spécifiée.';
    return;
  }

  const favBtn = document.getElementById('favorite-btn');
  if (favBtn) favBtn.dataset.recipeId = id;

  try {
    const res = await fetch(API_URL + '/get_recipe.php?id=' + encodeURIComponent(id));
    if (!res.ok) throw new Error('Erreur serveur');
    const payload = await res.json();
    if (!payload.success || !payload.recipe) throw new Error('Recette introuvable');

    const data = payload.recipe;
    const meta = data.meta || data;
    const ingredients = data.ingredients || [];
    const steps = data.steps || [];

    const titleEl = document.getElementById('recipe-title');
    if (titleEl) titleEl.textContent = meta.titre || '';

    const imgEl = document.getElementById('recipe-image');
    if (imgEl) {
      // prefer explicit image path; otherwise show alt text placeholder
      if (meta.image) {
        imgEl.src = (meta.image.startsWith('http') ? '' : '../') + meta.image;
        imgEl.alt = meta.titre || 'Image recette';
        imgEl.style.display = '';
        const altEl = document.getElementById('recipe-image-alt');
        if (altEl) altEl.remove();
      } else {
        // use a physical default image file when no recipe image is provided
        imgEl.src = '../asset/images/recettes/default.png';
        imgEl.alt = meta.image_alt || 'Pas d\'image disponible';
        imgEl.style.display = '';
        const altEl = document.getElementById('recipe-image-alt');
        if (altEl) altEl.remove();
      }
    }

    const descEl = document.getElementById('recipe-description');
    if (descEl) descEl.textContent = meta.description ?? meta.resume ?? '';

    const authorEl = document.getElementById('author');
    if (authorEl) {
      const authorName = [meta.auteur_prenom, meta.auteur_nom].filter(Boolean).join(' ') || meta.auteur_pseudo || '';
      authorEl.textContent = authorName ? 'Par ' + authorName : '';
    }

    const nutriEl = document.getElementById('nutriscore');
    if (nutriEl) nutriEl.textContent = (meta.nutriscore ?? '') ? 'Nutriscore : ' + meta.nutriscore : '';

    // nouveaux champs demandés
    const prepEl = document.getElementById('prep-time');
    if (prepEl) prepEl.textContent = meta.temps_realisation_min ? meta.temps_realisation_min + ' min' : '';

    const cuisineEl = document.getElementById('cuisine-origin');
    if (cuisineEl) cuisineEl.textContent = meta.nom_cuisine || '';

    const diffEl = document.getElementById('difficulty');
    if (diffEl) diffEl.textContent = meta.difficulte || '';

    const catEl = document.getElementById('category');
    if (catEl) catEl.textContent = meta.nom_categorie || '';

    const ingEl = document.getElementById('ingredients-list');
    if (ingEl) {
      ingEl.innerHTML = ingredients.map(i => `<li>${i.nom_ingredient}${i.quantite ? ' — ' + i.quantite + (i.unite ? ' ' + i.unite : '') : ''}</li>`).join('');
    }

    const stepsEl = document.getElementById('steps-list');
    if (stepsEl) {
      stepsEl.innerHTML = steps.map(s => `<li><strong>Étape ${s.numero_etape}:</strong> ${s.description}${s.duree_min ? ' ('+s.duree_min+' min)' : ''}</li>`).join('');
    }

  } catch (err) {
    const recipeSection = document.getElementById('recipe');
    if (recipeSection) recipeSection.textContent = 'Impossible de charger la recette.';
    console.error(err);
  }
});
