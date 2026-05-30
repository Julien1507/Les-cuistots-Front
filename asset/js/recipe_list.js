document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('recipe-search-form');
    const input = document.getElementById('recipe-search-input');
    const results = document.getElementById('recipes-results');
    const feedback = document.getElementById('recipes-feedback');
    const placeholderImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"%3E%3Crect width="800" height="500" fill="%23f2efe9"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="34" fill="%23807a72"%3ERecette%20sans%20image%3C/text%3E%3C/svg%3E';

    if (!form || !input || !results || !feedback) {
        return;
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function normalizeImagePath(path) {
        if (!path) {
            return placeholderImage;
        }

        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }

        if (path.startsWith('asset/')) {
            return '../' + path;
        }

        return '../asset/images/recettes/' + path;
    }

    function recipeCard(recipe) {
        const id = Number(recipe.id_recette || 0);
        const title = escapeHtml(recipe.titre || 'Recette sans titre');
        const cuisine = escapeHtml(recipe.nom_cuisine || 'Cuisine non renseignée');
        const category = escapeHtml(recipe.nom_categorie || 'Catégorie non renseignée');
        const difficulty = escapeHtml(recipe.difficulte || 'Difficulté non renseignée');
        const prep = Number(recipe.temps_realisation_min || 0);
        const author = escapeHtml(recipe.pseudo || ((recipe.prenom || '') + ' ' + (recipe.nom || '')).trim() || 'Auteur inconnu');
        const image = normalizeImagePath(String(recipe.image || ''));

        return `
            <div class="col-12 col-md-6 col-lg-4">
                <article class="card h-100 shadow-sm">
                    <img src="${image}" class="card-img-top" alt="${title}" style="height:220px;object-fit:cover;">
                    <div class="card-body d-flex flex-column">
                        <h2 class="h5 card-title">${title}</h2>
                        <p class="card-text mb-2"><strong>Type de cuisine :</strong> ${cuisine}</p>
                        <p class="card-text mb-2"><strong>Catégorie :</strong> ${category}</p>
                        <p class="card-text mb-2"><strong>Difficulté :</strong> ${difficulty}</p>
                        <p class="card-text mb-3"><strong>Temps de préparation :</strong> ${prep} min</p>
                        <p class="card-text text-muted mt-auto">Par ${author}</p>
                        <div class="d-flex gap-2 mt-2">
                            <a class="btn btn-outline-dark flex-grow-1" href="recipe.html?id=${id}">Voir la recette</a>
                            <button
                                class="btn btn-outline-danger btn-coeur"
                                data-id="${id}"
                                title="Ajouter aux favoris"
                            >🤍</button>
                        </div>
                    </div>
                </article>
            </div>
        `;
    }

    async function loadRecipes(searchTerm) {
        const query = searchTerm ? '?q=' + encodeURIComponent(searchTerm) : '';
        feedback.textContent = 'Chargement des recettes...';

        const response = await fetch(API_URL + '/get_recipes.php' + query, {
            method: 'GET',
        });

        if (!response.ok) {
            throw new Error('Erreur HTTP ' + response.status);
        }

        const payload = await response.json();

        if (!payload.success || !Array.isArray(payload.recipes)) {
            throw new Error('Format de reponse invalide');
        }

        const recipes = payload.recipes;

        if (recipes.length === 0) {
            results.innerHTML = '';
            feedback.textContent = 'Aucune recette trouvee.';
            return;
        }

        results.innerHTML = recipes.map(recipeCard).join('');
        feedback.textContent = recipes.length + ' recette(s) trouvee(s).';
        mettreAJourCoeurs();
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        loadRecipes(input.value.trim()).catch(function () {
            results.innerHTML = '';
            feedback.textContent = 'Impossible de charger les recettes pour le moment.';
        });
    });

    loadRecipes('').then(() => chargerEtatFavoris()).catch(function () {
        feedback.textContent = 'Impossible de charger les recettes pour le moment.';
    });
});
