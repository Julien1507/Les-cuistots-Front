const form = document.querySelector('form');
const token = localStorage.getItem('token');

// =============================================
// BROUILLON — sauvegarde automatique (localStorage)
// =============================================

const DRAFT_KEY = 'cuistots_draft_recette';
let _sauvegardeTimer = null;

/** Lit le formulaire et enregistre son état dans le localStorage. */
function sauvegarderBrouillon() {
    const meta = {
        titre:                 document.getElementById('titre').value,
        temps_realisation_min: document.getElementById('temps_realisation_min').value,
        nb_personnes:          document.getElementById('nb_personnes').value,
        id_cuisine:            document.getElementById('id_cuisine').value,
        id_categorie:          document.getElementById('id_categorie').value,
        difficulte:            document.getElementById('difficulte').value,
    };

    const ingredients = [];
    document.querySelectorAll('#ingredients-container .ingredient-bloc').forEach(bloc => {
        ingredients.push({
            id_ingredient:  bloc.querySelector('input[name="ingredient_id[]"]')?.value       || '',
            nom_ingredient: bloc.querySelector('.ingredient-search')?.value                  || '',
            quantite:       bloc.querySelector('input[name="ingredient_quantite[]"]')?.value || '',
            unite:          bloc.querySelector('.ingredient-unite')?.textContent             || '',
        });
    });

    const etapes = [];
    document.querySelectorAll('#etapes-container .etape-bloc textarea').forEach(ta => {
        etapes.push({ description: ta.value });
    });

    localStorage.setItem(DRAFT_KEY, JSON.stringify({ meta, ingredients, etapes }));
}

/** Attend 600 ms sans modification avant de sauvegarder (évite une sauvegarde par touche). */
function sauvegarderBrouillonDebounce() {
    clearTimeout(_sauvegardeTimer);
    _sauvegardeTimer = setTimeout(sauvegarderBrouillon, 600);
}

/**
 * Repeuple le formulaire depuis le brouillon.
 * À appeler APRÈS que cuisines, catégories ET ingredientsList soient chargés.
 */
function restaurerBrouillon() {
    let draft;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { return; }
    if (!draft) return;

    const { meta = {}, ingredients = [], etapes = [] } = draft;

    // Champs simples
    if (meta.titre)                 document.getElementById('titre').value                 = meta.titre;
    if (meta.temps_realisation_min) document.getElementById('temps_realisation_min').value = meta.temps_realisation_min;
    if (meta.nb_personnes)          document.getElementById('nb_personnes').value          = meta.nb_personnes;
    if (meta.id_cuisine)            document.getElementById('id_cuisine').value            = meta.id_cuisine;
    if (meta.id_categorie)          document.getElementById('id_categorie').value          = meta.id_categorie;

    // Difficulté : champ caché + boutons visuels
    if (meta.difficulte) {
        document.getElementById('difficulte').value = meta.difficulte;
        document.querySelectorAll('#diff-group .diff-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.value === meta.difficulte);
        });
    }

    // Ingrédients — on réutilise la fonction nommée
    ingredients.forEach(ing => {
        ajouterBlocIngredient(ing.id_ingredient || null, ing.quantite, ing.unite);
    });

    // Étapes — idem
    etapes.forEach(etape => {
        ajouterBlocEtape(etape.description);
    });
}

/** Supprime le brouillon (appelé après publication réussie). */
function effacerBrouillon() {
    localStorage.removeItem(DRAFT_KEY);
}

// Sauvegarde sur toute saisie dans le formulaire (champs texte, selects, textareas)
document.querySelector('form').addEventListener('input', sauvegarderBrouillonDebounce);

// Sauvegarde aussi quand on ajoute ou supprime un bloc (pas couvert par 'input')
document.getElementById('addIngredient').addEventListener('click', () => setTimeout(sauvegarderBrouillon, 0));
document.getElementById('addEtape').addEventListener('click',      () => setTimeout(sauvegarderBrouillon, 0));

document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        setTimeout(sauvegarderBrouillon, 0); // après que le DOM soit mis à jour
    }
});

// =============================================
// Aperçu de l'image uploadée
// =============================================

function attachImageListener() {
    document.getElementById('image').addEventListener('change', function () {
        const file = this.files[0];
        const zone = document.querySelector('.img-upload-zone');
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            zone.innerHTML = `
                <img src="${e.target.result}" alt="Aperçu" class="img-preview-thumb">
                <button type="button" id="removeImage" class="btn btn-outline-danger mt-2">
                    ✕ Supprimer l'image
                </button>
                <input type="file" id="image" name="image" accept="image/*" style="display:none">
            `;
            document.getElementById('removeImage').addEventListener('click', function (e) {
                e.stopPropagation();
                resetImageZone();
            });
        };
        reader.readAsDataURL(file);
    });
}

function resetImageZone() {
    const zone = document.querySelector('.img-upload-zone');
    zone.innerHTML = `
        <input type="file" id="image" name="image" accept="image/*">
        <i class="bi bi-image" style="font-size: 2rem; color: #adb5bd;"></i>
        <span>Cliquer pour choisir une image</span>
    `;
    attachImageListener();
}

// =============================================
// Boutons de difficulté
// =============================================

document.querySelectorAll('#diff-group .diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#diff-group .diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('difficulte').value = btn.dataset.value;
    });
});

// =============================================
// Soumission du formulaire
// =============================================

if (!token) {
    window.location.href = `login.html`;
} else {
    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const hiddenIds = document.querySelectorAll('input[name="ingredient_id[]"]');
        for (const input of hiddenIds) {
            if (!input.value) {
                alert('Veuillez sélectionner un ingrédient dans la liste de suggestions.');
                return;
            }
        }

        try {
            const formData = new FormData(form);
            const response = await fetch(`${API_URL}/add_recipe.php`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                alert(data.message || 'Erreur lors de la création de la recette.');
                return;
            }

            effacerBrouillon();
            window.location.href = `${FRONT_URL_PAGES}/recipe.html?id=${data.id_recette}`;
        } catch (error) {
            alert('Erreur réseau. Réessayez.');
        }
    });
}

// =============================================
// Chargement des données + restauration brouillon
// =============================================

let ingredientsList = [];

Promise.all([
    fetch(`${API_URL}/get_cuisines.php`).then(r => r.json()),
    fetch(`${API_URL}/get_categories.php`).then(r => r.json()),
    fetch(`${API_URL}/get_ingredients.php`, {
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()),
])
.then(([cuisines, categories, ingredients]) => {

    // Remplir le select cuisine
    const selectCuisine = document.getElementById('id_cuisine');
    selectCuisine.innerHTML = '<option value="">-- Choisir --</option>';
    cuisines.forEach(cuisine => {
        const option = document.createElement('option');
        option.value = cuisine.id_cuisine;
        option.textContent = cuisine.nom_cuisine;
        selectCuisine.appendChild(option);
    });

    // Remplir le select catégorie
    const selectCategorie = document.getElementById('id_categorie');
    selectCategorie.innerHTML = '<option value="">-- Choisir --</option>';
    categories.forEach(categorie => {
        const option = document.createElement('option');
        option.value = categorie.id_categorie;
        option.textContent = categorie.nom_categorie;
        selectCategorie.appendChild(option);
    });

    // Stocker la liste des ingrédients
    ingredientsList = ingredients;

    // ✅ Tout est prêt → restaurer le brouillon
    restaurerBrouillon();
})
.catch(() => {
    console.error('Impossible de charger les données du formulaire.');
});

// =============================================
// Gestion des ingrédients
// =============================================

function ajouterBlocIngredient(selectedId = null, quantite = '', unite = '') {
    const container = document.getElementById('ingredients-container');
    const ingTrouve = ingredientsList.find(i => i.id_ingredient === parseInt(selectedId));
    const nomPreRempli    = ingTrouve ? ingTrouve.nom_ingredient : '';
    const unitePreRemplie = unite || ingTrouve?.unite_default || 'N/A';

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

document.getElementById('addIngredient').addEventListener('click', () => ajouterBlocIngredient());

// =============================================
// Autocomplétion ingrédients
// =============================================

// Normalise une chaîne pour la comparaison (minuscules, sans accents)
function normaliser(str) {
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Attache les événements d'autocomplétion à un bloc d'ingrédient donné
function attacherAutocomplete(bloc) {
    const searchInput = bloc.querySelector('.ingredient-search');
    const hiddenInput = bloc.querySelector('input[name="ingredient_id[]"]');
    const liste       = bloc.querySelector('.autocomplete-list');
    const uniteSpan   = bloc.querySelector('.ingredient-unite');

    searchInput.addEventListener('input', function () {
        const terme = normaliser(this.value.trim());
        liste.innerHTML = '';
        hiddenInput.value = '';
        uniteSpan.textContent = 'N/A';

        if (terme.length < 1) {
            liste.style.display = 'none';
            return;
        }

        const resultats = ingredientsList.filter(ing =>
            normaliser(ing.nom_ingredient).includes(terme)
        );

        if (resultats.length === 0) {
            liste.style.display = 'none';
            return;
        }

        resultats.forEach(ing => {
            const li = document.createElement('li');
            li.textContent = ing.is_public == 0 ? `${ing.nom_ingredient} (perso)` : ing.nom_ingredient;
            li.style.cssText = 'padding: 6px 12px; cursor: pointer;';

            li.addEventListener('mousedown', function () {
                searchInput.value     = ing.nom_ingredient;
                hiddenInput.value     = ing.id_ingredient;
                uniteSpan.textContent = ing.unite_default || 'N/A';
                liste.style.display   = 'none';
            });

            li.addEventListener('mouseover', () => li.style.background = '#f8f4f0');
            li.addEventListener('mouseout',  () => li.style.background = '');

            liste.appendChild(li);
        });

        liste.style.display = 'block';
    });

    searchInput.addEventListener('blur', function () {
        setTimeout(() => { liste.style.display = 'none'; }, 150);
    });
    searchInput.addEventListener('focus', function () {
        if (this.value.trim().length >= 1) this.dispatchEvent(new Event('input'));
    });
}

// =============================================
// Gestion des étapes
// =============================================

function ajouterBlocEtape(description = '') {
    const container = document.getElementById('etapes-container');
    const numero = container.querySelectorAll('.etape-bloc').length + 1;
    container.insertAdjacentHTML('beforeend', `
        <div class="etape-bloc mb-2">
            <label>Étape ${numero}</label>
            <textarea class="form-control" name="etape_description[]" rows="2" placeholder="Description de l'étape" required>${description}</textarea>
            <button type="button" class="btn btn-danger btn-remove mt-1">✕ Supprimer</button>
        </div>
    `);
}

document.getElementById('addEtape').addEventListener('click', () => ajouterBlocEtape());

// =============================================
// Suppression d'un bloc (ingrédient ou étape)
// =============================================

document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        e.target.closest('div').remove();
    }
});

// =============================================
// Initialisations au chargement
// =============================================

attachImageListener();

// =============================================
// Ingrédient personnalisé
// =============================================

// Afficher le bouton "Ajouter un ingrédient perso" seulement si l'utilisateur est connecté
if (token) {
    document.getElementById('openModalIngredientPerso').style.display = 'inline-block';
}

// Soumission du formulaire d'ingrédient personnalisé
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
        sel_100g:              document.getElementById('perso-sel').value       || null,
        sodium_100g:           document.getElementById('perso-sodium').value    || null,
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

        const newOption = document.createElement('option');
        newOption.value = data.id_ingredient;
        newOption.dataset.unite = payload.unite_default || '';
        newOption.textContent = `${nom} (perso)`;

        document.querySelectorAll('#ingredients-container select[name="ingredient_id[]"]').forEach(select => {
            select.appendChild(newOption.cloneNode(true));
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

// =============================================
// Nombre de personnes
// =============================================

const input    = document.getElementById('nb_personnes');
const btnPlus  = document.getElementById('btn-plus-pers');
const btnMoins = document.getElementById('btn-moins-pers');

btnPlus.addEventListener('click', () => {
    if (input.value < 99) { input.value++; sauvegarderBrouillonDebounce(); }
});
btnMoins.addEventListener('click', () => {
    if (input.value > 1) { input.value--; sauvegarderBrouillonDebounce(); }
});