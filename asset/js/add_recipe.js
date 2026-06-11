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
            <button type="button" id="removeImage" class="btn btn-sm btn-outline-danger mt-2">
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

    // On construit les <option> à partir de la liste chargée au démarrage
    const options = ingredientsList.map(ing => {
        const label = ing.id_utilisateur
            ? `${ing.nom_ingredient} (perso)`
            : ing.nom_ingredient;
        return `<option value="${ing.id_ingredient}" data-unite="${ing.unite_default || ''}">${label}</option>`;
    }).join('');

    // On ajoute un nouveau bloc ingrédient avec un <select> à la place du champ texte libre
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
            >
            <!-- Affiche l'unité automatiquement quand on choisit un ingrédient -->
            <span class="ingredient-unite text-muted" style="min-width: 80px">N/A</span>
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `);

    // Quand l'utilisateur choisit un ingrédient dans le select,
    // on affiche automatiquement son unité (grammes, ml, etc.)
    const lastBloc = container.lastElementChild;
    const select = lastBloc.querySelector('select');
    const uniteSpan = lastBloc.querySelector('.ingredient-unite');

    select.addEventListener('change', function () {
        const selectedOption = this.options[this.selectedIndex];
        // data-unite contient l'unité stockée dans la BDD
        uniteSpan.textContent = selectedOption.dataset.unite || 'N/A';
    });
});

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
                <button type="button" id="removeImage" class="btn btn-sm btn-outline-danger mt-2">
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
