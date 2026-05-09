const form = document.querySelector('form');
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'login.php';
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

            window.location.href = data.redirect_url || `recipe.php?id=${data.id_recette}`;
        } catch (error) {
            alert('Erreur réseau. Réessayez.');
        }
    });
}
// Remplir le select cuisine
fetch(`${API_URL}/get_cuisines.php`)
    .then(res => res.json())
    .then(cuisines => {
        const select = document.getElementById('id_cuisine');
        cuisines.forEach(cuisine => {
            const option = document.createElement('option');
            option.value = cuisine.id_cuisine;
            option.textContent = cuisine.nom_cuisine;
            select.appendChild(option);
        });
    });

// Remplir le select catégorie
fetch(`${API_URL}/get_categories.php`)
    .then(res => res.json())
    .then(categories => {
        const select = document.getElementById('id_categorie');
        categories.forEach(categorie => {
            const option = document.createElement('option');
            option.value = categorie.id_categorie;
            option.textContent = categorie.nom_categorie;
            select.appendChild(option);
        });
    });

// Gestion des ingrédients
document.getElementById('addIngredient').addEventListener('click', function () {
    const container = document.getElementById('ingredients-container');
    container.insertAdjacentHTML('beforeend', `
        <div class="ingredient-bloc d-flex gap-2 mb-2">
            <input type="text"   class="form-control" name="ingredient_nom[]"      placeholder="Ingrédient" required>
            <input type="number" class="form-control" name="ingredient_quantite[]" placeholder="Quantité"   min="0" step="0.1">
            <input type="text"   class="form-control" name="ingredient_unite[]"    placeholder="Unité (g, ml...)">
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `);
});

// Gestion des étapes
document.getElementById('addEtape').addEventListener('click', function () {
    const container = document.getElementById('etapes-container');
    const numero = container.querySelectorAll('.etape-bloc').length + 1;
    container.insertAdjacentHTML('beforeend', `
        <div class="etape-bloc mb-2">
            <label>Étape ${numero}</label>
            <textarea class="form-control" name="etape_description[]" rows="2" placeholder="Description de l'étape" required></textarea>
            <input type="number" class="form-control mt-1" name="etape_duree[]" placeholder="Durée (minutes)" min="0">
            <button type="button" class="btn btn-danger btn-remove mt-1">✕ Supprimer</button>
        </div>
    `);
});

// Suppression d'un bloc (ingrédient ou étape)
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        const bloc = e.target.closest('.ingredient-bloc') || e.target.closest('.etape-bloc');
        if (bloc) {
            bloc.remove();
        }
    }
});