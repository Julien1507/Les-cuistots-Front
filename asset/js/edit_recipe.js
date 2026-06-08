// =============================================
// edit_recipe.js
// =============================================

const token = localStorage.getItem('token');

// --- Vérification du token ---
if (!token) {
    window.location.href = 'login.html';
}

// --- Récupérer l'id de la recette depuis l'URL (?id=5) ---
const params   = new URLSearchParams(window.location.search);
const recipeId = params.get('id');

if (!recipeId) {
    alert('Aucune recette spécifiée.');
    window.location.href = 'profile.html';
}

// Mettre à jour le lien "Annuler"
const cancelLink = document.getElementById('cancel-link');
if (cancelLink) {
    cancelLink.href = `recipe.html?id=${recipeId}`;
}

// Remplir le champ caché
document.getElementById('id_recette').value = recipeId;

// =============================================
// Chargement des listes (cuisines, catégories, ingrédients)
// puis chargement de la recette existante
// =============================================

let ingredientsList = [];

// On utilise Promise.all pour attendre que les 3 listes soient chargées
// avant de charger la recette et de préremplir les selects
Promise.all([
    fetch(`${API_URL}/get_cuisines.php`).then(r => r.json()),
    fetch(`${API_URL}/get_categories.php`).then(r => r.json()),
    fetch(`${API_URL}/get_ingredients.php`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    }).then(r => r.json()),
])
.then(([cuisines, categories, ingredients]) => {

    // Remplir le select cuisine
    const selectCuisine = document.getElementById('id_cuisine');
    cuisines.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id_cuisine;
        opt.textContent = c.nom_cuisine;
        selectCuisine.appendChild(opt);
    });

    // Remplir le select catégorie
    const selectCategorie = document.getElementById('id_categorie');
    categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id_categorie;
        opt.textContent = c.nom_categorie;
        selectCategorie.appendChild(opt);
    });

    // Stocker la liste des ingrédients
    ingredientsList = ingredients;

    // Maintenant que les selects sont remplis, charger la recette
    return fetch(`${API_URL}/get_recipe.php?id=${encodeURIComponent(recipeId)}`);
})
.then(r => r.json())
.then(payload => {
    if (!payload.success || !payload.recipe) {
        alert('Recette introuvable.');
        window.location.href = 'profile.html';
        return;
    }

    const meta        = payload.recipe.meta        || {};
    const ingredients = payload.recipe.ingredients || [];
    const steps       = payload.recipe.steps       || [];

    // --- Préremplir les champs simples ---
    document.getElementById('titre').value               = meta.titre               || '';
    document.getElementById('temps_realisation_min').value = meta.temps_realisation_min || '';

    // Préremplir les selects (la valeur doit correspondre exactement à un <option value="...">)
    document.getElementById('id_cuisine').value   = meta.id_cuisine   || '';
    document.getElementById('id_categorie').value = meta.id_categorie || '';
    // Convertir en minuscule pour correspondre aux value= du select
    document.getElementById('difficulte').value = (meta.difficulte || 'facile').toLowerCase();

    // Afficher l'image actuelle
    if (meta.image) {
        const imgEl = document.getElementById('image-preview');
        imgEl.src   = '../' + meta.image;
        imgEl.style.display = 'block';
    }

    // --- Préremplir les ingrédients ---
    ingredients.forEach(ing => {
        ajouterBlocIngredient(ing.id_ingredient, ing.quantite, ing.unite);
    });

    // --- Préremplir les étapes ---
    steps.forEach(step => {
        ajouterBlocEtape(step.description, step.duree_min);
    });
})
.catch(err => {
    console.error(err);
    alert('Erreur lors du chargement de la recette.');
});

// =============================================
// Fonctions pour ajouter un bloc ingrédient
// =============================================

function ajouterBlocIngredient(selectedId = null, quantite = '', unite = '') {
    const container = document.getElementById('ingredients-container');

    const options = ingredientsList.map(ing =>
        `<option value="${ing.id_ingredient}" data-unite="${ing.unite_default || ''}" ${parseInt(selectedId) === ing.id_ingredient ? 'selected' : ''}>
            ${ing.nom_ingredient}
        </option>`
    ).join('');

    container.insertAdjacentHTML('beforeend', `
        <div class="ingredient-bloc d-flex gap-2 mb-2 align-items-center">
            <select class="form-control" name="ingredient_id[]" required>
                <option value="">-- Choisir un ingrédient --</option>
                ${options}
            </select>
            <input
                type="number"
                class="form-control"
                name="ingredient_quantite[]"
                placeholder="Quantité"
                min="0"
                step="0.1"
                style="max-width: 120px"
                value="${quantite || ''}"
            >
            <span class="ingredient-unite text-muted" style="min-width: 80px">${unite || 'N/A'}</span>
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `);

    // Mettre à jour l'unité quand on change le select
    const lastBloc  = container.lastElementChild;
    const select    = lastBloc.querySelector('select');
    const uniteSpan = lastBloc.querySelector('.ingredient-unite');

    select.addEventListener('change', function () {
        const selectedOption = this.options[this.selectedIndex];
        uniteSpan.textContent = selectedOption.dataset.unite || 'N/A';
    });
}

function ajouterBlocEtape(description = '', duree = '') {
    const container = document.getElementById('etapes-container');
    const numero    = container.querySelectorAll('.etape-bloc').length + 1;

    container.insertAdjacentHTML('beforeend', `
        <div class="etape-bloc mb-2">
            <label>Étape ${numero}</label>
            <textarea class="form-control" name="etape_description[]" rows="2" required>${description}</textarea>
            <button type="button" class="btn btn-danger btn-remove mt-1">✕ Supprimer</button>
        </div>
    `);
}

// =============================================
// Boutons "Ajouter" ingrédient et étape
// =============================================

document.getElementById('addIngredient').addEventListener('click', () => {
    ajouterBlocIngredient();
});

document.getElementById('addEtape').addEventListener('click', () => {
    ajouterBlocEtape();
});

// Suppression d'un bloc (délégation d'événement)
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        e.target.closest('div').remove();
    }
});

// =============================================
// Soumission du formulaire
// =============================================

const form = document.querySelector('form');

form.addEventListener('submit', async function (e) {
    e.preventDefault();

    try {
        const formData = new FormData(form);

        const response = await fetch(`${API_URL}/edit_recipe.php`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || 'Erreur lors de la modification.');
            return;
        }

        // Rediriger vers la fiche recette
        window.location.href = `${FRONT_URL_PAGES}/recipe.html?id=${data.id_recette}`;

    } catch (err) {
        alert('Erreur réseau. Réessayez.');
    }
});

// --- Ingrédient personnalisé ---
if (token) {
    document.getElementById('openModalIngredientPerso').style.display = 'inline-block';
}

document.getElementById('saveIngredientPerso').addEventListener('click', async function () {
    const nom = document.getElementById('perso-nom').value.trim();

    if (!nom) {
        alert('Le nom de l\'ingrédient est obligatoire.');
        return;
    }

    const payload = {
        nom_ingredient:        nom,
        unite_default:         document.getElementById('perso-unite').value || null,
        energie_kcal_100g:     document.getElementById('perso-kcal').value        || null,
        matieres_grasses_100g: document.getElementById('perso-mg').value          || null,
        glucides_100g:         document.getElementById('perso-glucides').value     || null,
        fibres_100g:           document.getElementById('perso-fibres').value       || null,
        proteines_100g:        document.getElementById('perso-proteines').value    || null,
        sel_100g:              document.getElementById('perso-sel').value          || null,
        sodium_100g:           document.getElementById('perso-sodium').value       || null,
    };

    try {
        const response = await fetch(`${API_URL}/create_ingredient_perso.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || 'Erreur lors de la création de l\'ingrédient.');
            return;
        }

        ingredientsList.push({
            id_ingredient:  data.id_ingredient,
            nom_ingredient: nom,
            unite_default:  payload.unite_default,
        });

        document.querySelector('#modalIngredientPerso [data-bs-dismiss="modal"]').click();
        document.getElementById('perso-nom').value      = '';
        document.getElementById('perso-unite').value    = '';
        document.getElementById('perso-kcal').value     = '';
        document.getElementById('perso-mg').value       = '';
        document.getElementById('perso-glucides').value = '';
        document.getElementById('perso-fibres').value   = '';
        document.getElementById('perso-proteines').value = '';
        document.getElementById('perso-sel').value      = '';
        document.getElementById('perso-sodium').value   = '';
        alert(`Ingrédient "${nom}" créé avec succès ! Vous pouvez maintenant l'ajouter à votre recette.`);

    } catch (error) {
        alert('Erreur réseau. Réessayez.');
    }
});

/* Gestion du nombre de personnes */
const input    = document.getElementById('nb_personnes');
const btnPlus  = document.getElementById('btn-plus-pers');
const btnMoins = document.getElementById('btn-moins-pers');
document.getElementById('nb_personnes').value = recipe.meta.nb_personnes || 4;
btnPlus.addEventListener('click',  () => { if (input.value < 99) input.value++; });
btnMoins.addEventListener('click', () => { if (input.value > 1)  input.value--; });
