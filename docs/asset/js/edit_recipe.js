// =============================================
// edit_recipe.js
// =============================================

const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'login.html';
}

const params   = new URLSearchParams(window.location.search);
const recipeId = params.get('id');

if (!recipeId) {
    alert('Aucune recette spécifiée.');
    window.location.href = 'profile.html';
}

const cancelLink = document.getElementById('cancel-link');
if (cancelLink) {
    // Si on vient du back-office, le lien retour pointe vers admin-recipes
    if (params.get('from') === 'admin') {
        cancelLink.href = 'admin-recipes.html';
        cancelLink.textContent = '← Retour à la gestion des recettes';
    } else {
        cancelLink.href = `recipe.html?id=${recipeId}`;
    }
}

document.getElementById('id_recette').value = recipeId;

let ingredientsList = [];

Promise.all([
    fetch(`${API_URL}/get_cuisines.php`).then(r => r.json()),
    fetch(`${API_URL}/get_categories.php`).then(r => r.json()),
    fetch(`${API_URL}/get_ingredients.php`, {
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()),
])
.then(([cuisines, categories, ingredients]) => {

    const selectCuisine = document.getElementById('id_cuisine');
    cuisines.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id_cuisine;
        opt.textContent = c.nom_cuisine;
        selectCuisine.appendChild(opt);
    });

    const selectCategorie = document.getElementById('id_categorie');
    categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id_categorie;
        opt.textContent = c.nom_categorie;
        selectCategorie.appendChild(opt);
    });

    ingredientsList = ingredients;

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

    document.getElementById('titre').value                 = meta.titre                || '';
    document.getElementById('temps_realisation_min').value = meta.temps_realisation_min || '';
    document.getElementById('id_cuisine').value            = meta.id_cuisine            || '';
    document.getElementById('id_categorie').value          = meta.id_categorie          || '';
    document.getElementById('difficulte').value            = (meta.difficulte || 'facile').toLowerCase();

    // ✅ Préremplir nb_personnes ici, où on a accès à meta
    document.getElementById('nb_personnes').value = meta.nb_personnes || 4;

    if (meta.image) {
        const imgEl = document.getElementById('image-preview');
        imgEl.src   = '../' + meta.image;
        imgEl.style.display = 'block';
    }

    ingredients.forEach(ing => {
        ajouterBlocIngredient(ing.id_ingredient, ing.quantite, ing.unite);
    });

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

    // Trouver le nom de l'ingrédient sélectionné (pour préremplir le champ texte)
    const ingTrouve = ingredientsList.find(i => i.id_ingredient === parseInt(selectedId));
    const nomPreRempli = ingTrouve ? ingTrouve.nom_ingredient : '';
    const unitePreRemplie = unite || (ingTrouve ? ingTrouve.unite_default : '') || 'N/A';

    container.insertAdjacentHTML('beforeend', `
        <div class="ingredient-bloc d-flex gap-2 mb-2 align-items-start">
            <div class="autocomplete-wrapper position-relative" style="flex: 1">
                <input
                    type="text"
                    class="form-control ingredient-search"
                    placeholder="Rechercher un ingrédient..."
                    autocomplete="off"
                    value="${nomPreRempli}"
                >
                <input type="hidden" name="ingredient_id[]" value="${selectedId || ''}">
                <ul class="autocomplete-list list-unstyled border rounded bg-white shadow-sm position-absolute w-100 mb-0"
                    style="z-index:1000; max-height:200px; overflow-y:auto; display:none; top:100%">
                </ul>
            </div>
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
            <span class="ingredient-unite text-muted" style="min-width: 80px; padding-top: 8px">${unitePreRemplie}</span>
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `);

    const lastBloc = container.lastElementChild;
    attacherAutocomplete(lastBloc);
}

// --- Supprime les accents d'une chaîne pour une comparaison insensible aux diacritiques ---
function normaliser(str) {
    return str
        .toLowerCase()
        .normalize('NFD')               // décompose "â" → "a" + diacritique
        .replace(/[\u0300-\u036f]/g, ''); // supprime les diacritiques
}

// =============================================
// fonction d'autocomplétion pour les ingrédients
// =============================================

function attacherAutocomplete(bloc) {
    const searchInput = bloc.querySelector('.ingredient-search');
    const hiddenInput = bloc.querySelector('input[name="ingredient_id[]"]');
    const liste       = bloc.querySelector('.autocomplete-list');
    const uniteSpan   = bloc.querySelector('.ingredient-unite');

    searchInput.addEventListener('input', function () {
        const terme = normaliser(this.value.trim());
        liste.innerHTML = '';
        hiddenInput.value = '';         // reset la sélection si on retape
        uniteSpan.textContent = 'N/A';

        if (terme.length < 1) {
            liste.style.display = 'none';
            return;
        }

        const resultats = ingredientsList.filter(ing => normaliser(ing.nom_ingredient).includes(terme));

        if (resultats.length === 0) {
            liste.style.display = 'none';
            return;
        }

        resultats.forEach(ing => {
            const li = document.createElement('li');
            li.textContent = ing.is_public == 0 ? `${ing.nom_ingredient} (perso)` : ing.nom_ingredient;
            li.style.cssText = 'padding: 6px 12px; cursor: pointer;';

            li.addEventListener('mousedown', function () {
                // mousedown déclenche avant blur, donc la liste ne disparaît pas trop tôt
                searchInput.value     = ing.nom_ingredient;
                hiddenInput.value     = ing.id_ingredient;
                uniteSpan.textContent = ing.unite_default || 'N/A';
                liste.style.display   = 'none';
            });

            li.addEventListener('mouseover',  () => li.style.background = '#f8f4f0');
            li.addEventListener('mouseout',   () => li.style.background = '');

            liste.appendChild(li);
        });

        liste.style.display = 'block';
    });

    // Fermer la liste quand on quitte le champ
    searchInput.addEventListener('blur', function () {
        setTimeout(() => { liste.style.display = 'none'; }, 150);
    });
    searchInput.addEventListener('focus', function () {
        if (this.value.trim().length >= 1) this.dispatchEvent(new Event('input'));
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

document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        e.target.closest('div').remove();
    }
});

// =============================================
// Boutons + et − pour nb_personnes
// =============================================

const inputPersonnes = document.getElementById('nb_personnes');
const btnPlus        = document.getElementById('btn-plus-pers');
const btnMoins       = document.getElementById('btn-moins-pers');

btnPlus.addEventListener('click',  () => { if (inputPersonnes.value < 99) inputPersonnes.value++; });
btnMoins.addEventListener('click', () => { if (inputPersonnes.value > 1)  inputPersonnes.value--; });

// =============================================
// Soumission du formulaire
// =============================================

const form = document.querySelector('form');

form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const hiddenIds = document.querySelectorAll('input[name="ingredient_id[]"]');
    for (const input of hiddenIds) {
        if (!input.value) {
            alert('Veuillez sélectionner un ingrédient dans la liste de suggestions.');
            return;
        }
    }

    try {
        const formData = new FormData(form);

        const response = await fetch(`${API_URL}/edit_recipe.php`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || 'Erreur lors de la modification.');
            return;
        }

        if (params.get('from') === 'admin') {
            window.location.href = 'admin-recipes.html';
        } else {
            window.location.href = `${FRONT_URL_PAGES}/recipe.html?id=${data.id_recette}`;
}

    } catch (err) {
        alert('Erreur réseau. Réessayez.');
    }
});

// =============================================
// Ingrédient personnalisé
// =============================================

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
        unite_default:         document.getElementById('perso-unite').value     || null,
        energie_kcal_100g:     document.getElementById('perso-kcal').value      || null,
        matieres_grasses_100g: document.getElementById('perso-mg').value        || null,
        glucides_100g:         document.getElementById('perso-glucides').value  || null,
        fibres_100g:           document.getElementById('perso-fibres').value    || null,
        proteines_100g:        document.getElementById('perso-proteines').value || null,
        sel_100g:              document.getElementById('perso-sel').value        || null,
        sodium_100g:           document.getElementById('perso-sodium').value     || null,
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

        // Ajouter la nouvelle option à tous les selects déjà présents
        const newOption = document.createElement('option');
        newOption.value = data.id_ingredient;
        newOption.dataset.unite = payload.unite_default || '';
        newOption.textContent = `${nom} (perso)`;

        document.querySelectorAll('#ingredients-container select[name="ingredient_id[]"]').forEach(select => {
            select.appendChild(newOption.cloneNode(true));
        });

        document.querySelector('#modalIngredientPerso [data-bs-dismiss="modal"]').click();
        document.getElementById('perso-nom').value       = '';
        document.getElementById('perso-unite').value     = '';
        document.getElementById('perso-kcal').value      = '';
        document.getElementById('perso-mg').value        = '';
        document.getElementById('perso-glucides').value  = '';
        document.getElementById('perso-fibres').value    = '';
        document.getElementById('perso-proteines').value = '';
        document.getElementById('perso-sel').value       = '';
        document.getElementById('perso-sodium').value    = '';
        alert(`Ingrédient "${nom}" créé avec succès ! Vous pouvez maintenant l'ajouter à votre recette.`);

    } catch (error) {
        alert('Erreur réseau. Réessayez.');
    }
});