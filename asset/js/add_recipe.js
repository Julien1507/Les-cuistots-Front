const form = document.querySelector('form');
const token = localStorage.getItem('token');

// --- Aperçu de l'image uploadée ---
document.getElementById('image').addEventListener('change', function () {
    const file = this.files[0];
    const zone = document.querySelector('.img-upload-zone');

    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        // Remplace le contenu de la zone par l'aperçu
        zone.innerHTML = `
            <img src="${e.target.result}" alt="Aperçu de la recette" class="img-preview-thumb">
            <button type="button" id="removeImage" class="btn btn-outline-danger mt-2">
                ✕ Supprimer l'image
            </button>
            <input type="file" id="image" name="image" accept="image/*" style="display:none">
        `;

        // Bouton pour annuler et revenir à la zone vide
        document.getElementById('removeImage').addEventListener('click', function (e) {
            e.stopPropagation(); // évite de rouvrir le sélecteur de fichier
            resetImageZone();
        });
    };
    reader.readAsDataURL(file);
});

function resetImageZone() {
    const zone = document.querySelector('.img-upload-zone');
    zone.innerHTML = `
        <input type="file" id="image" name="image" accept="image/*">
        <span style="font-size: 2rem;">🖼️</span>
        <span>Cliquer pour choisir une image</span>
    `;
    // Réattache le listener sur le nouvel input recréé
    document.getElementById('image').addEventListener('change', arguments.callee.__wrapper__);
}

// Gestion des boutons de difficulté
document.querySelectorAll('#diff-group .diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#diff-group .diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('difficulte').value = btn.dataset.value;
    });
});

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

            window.location.href = `${FRONT_URL_PAGES}/recipe.html?id=${data.id_recette}`;
        } catch (error) {
            alert('Erreur réseau. Réessayez.');
        }
    });
}

// --- Remplir le select cuisine ---
fetch(`${API_URL}/get_cuisines.php`)
    .then(res => res.json())
    .then(cuisines => {
        const select = document.getElementById('id_cuisine');
        select.innerHTML = '<option value="">-- Choisir --</option>';
        cuisines.forEach(cuisine => {
            const option = document.createElement('option');
            option.value = cuisine.id_cuisine;
            option.textContent = cuisine.nom_cuisine;
            select.appendChild(option);
        });
    });

// --- Remplir le select catégorie ---
fetch(`${API_URL}/get_categories.php`)
    .then(res => res.json())
    .then(categories => {
        const select = document.getElementById('id_categorie');
        select.innerHTML = '<option value="">-- Choisir --</option>';
        categories.forEach(categorie => {
            const option = document.createElement('option');
            option.value = categorie.id_categorie;
            option.textContent = categorie.nom_categorie;
            select.appendChild(option);
        });
    });

// --- Charger la liste des ingrédients depuis la BDD ---
// On stocke la liste dans une variable pour la réutiliser à chaque clic sur "Ajouter un ingrédient"
let ingredientsList = [];

fetch(`${API_URL}/get_ingredients.php`, {
    headers: {
        'Authorization': `Bearer ${token}`
    }
})
    .then(res => res.json())
    .then(ingredients => {
        ingredientsList = ingredients;
    })
    .catch(() => {
        console.error('Impossible de charger la liste des ingrédients.');
    });

// --- Gestion des ingrédients ---
document.getElementById('addIngredient').addEventListener('click', function () {
    const container = document.getElementById('ingredients-container');

    container.insertAdjacentHTML('beforeend', `
        <div class="ingredient-bloc d-flex gap-2 mb-2 align-items-start">
            <div class="autocomplete-wrapper position-relative" style="flex: 1">
                <input
                    type="text"
                    class="form-control ingredient-search"
                    placeholder="Rechercher un ingrédient..."
                    autocomplete="off"
                >
                <input type="hidden" name="ingredient_id[]">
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
            >
            <span class="ingredient-unite text-muted" style="min-width: 80px; padding-top: 8px">N/A</span>
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `);

    const lastBloc = container.lastElementChild;
    attacherAutocomplete(lastBloc);
});

// --- Supprime les accents d'une chaîne pour une comparaison insensible aux diacritiques ---
function normaliser(str) {
    return str
        .toLowerCase()
        .normalize('NFD')               // décompose "â" → "a" + diacritique
        .replace(/[\u0300-\u036f]/g, ''); // supprime les diacritiques
}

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

// --- Gestion des étapes ---
document.getElementById('addEtape').addEventListener('click', function () {
    const container = document.getElementById('etapes-container');
    const numero = container.querySelectorAll('.etape-bloc').length + 1;
    container.insertAdjacentHTML('beforeend', `
        <div class="etape-bloc mb-2">
            <label>Étape ${numero}</label>
            <textarea class="form-control" name="etape_description[]" rows="2" placeholder="Description de l'étape" required></textarea>
            <button type="button" class="btn btn-danger btn-remove mt-1">✕ Supprimer</button>
        </div>
    `);
});

// --- Suppression d'un bloc (ingrédient ou étape) ---
// On écoute les clics sur toute la page pour attraper les boutons ajoutés dynamiquement
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        e.target.closest('div').remove();
    }
});

// --- Aperçu de l'image uploadée ---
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


//Réinitialise la zone d'upload d'image.
//Supprime l'aperçu actuel et recrée le champ de sélection.
function resetImageZone() {
    const zone = document.querySelector('.img-upload-zone');
    zone.innerHTML = `
        <input type="file" id="image" name="image" accept="image/*">
        <span style="font-size: 2rem;">🖼️</span>
        <span>Cliquer pour choisir une image</span>
    `;
    attachImageListener(); // réattache le listener sur le nouvel input
}

attachImageListener(); // premier appel au chargement de la page

// --- Ingrédient personnalisé ---

// Afficher le bouton uniquement si connecté
if (token) {
    document.getElementById('openModalIngredientPerso').style.display = 'inline-block';
}

// Sauvegarder l'ingrédient personnalisé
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

        // Ajouter le nouvel ingrédient à la liste en mémoire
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

        // Fermer la modal et vider les champs
        document.querySelector('#modalIngredientPerso [data-bs-dismiss="modal"]').click();
        document.getElementById('perso-nom').value     = '';
        document.getElementById('perso-unite').value   = '';
        document.getElementById('perso-kcal').value    = '';
        document.getElementById('perso-mg').value      = '';
        document.getElementById('perso-glucides').value = '';
        document.getElementById('perso-fibres').value  = '';
        document.getElementById('perso-proteines').value = '';
        document.getElementById('perso-sel').value     = '';
        document.getElementById('perso-sodium').value  = '';
        alert(`Ingrédient "${nom}" créé avec succès ! Vous pouvez maintenant l'ajouter à votre recette.`);

    } catch (error) {
        alert('Erreur réseau. Réessayez.');
    }
});
/* Gestion du nombre de personnes */
const input    = document.getElementById('nb_personnes');
const btnPlus  = document.getElementById('btn-plus-pers');
const btnMoins = document.getElementById('btn-moins-pers');
btnPlus.addEventListener('click',  () => { if (input.value < 99) input.value++; });
btnMoins.addEventListener('click', () => { if (input.value > 1)  input.value--; });