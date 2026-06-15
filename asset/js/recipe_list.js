// recipe_list.js — Affichage des recettes en style menu, groupées par catégorie

document.addEventListener('DOMContentLoaded', function () {

    // --- Éléments du DOM ---
    const form     = document.getElementById('recipe-search-form');
    const input    = document.getElementById('recipe-search-input');
    const results  = document.getElementById('recipes-results');
    const feedback = document.getElementById('recipes-feedback');

    if (!form || !input || !results || !feedback) return;

    // -------------------------------------------------------------------
    // escapeHtml — protège contre les injections XSS
    // -------------------------------------------------------------------
    function escapeHtml(value) {
        return String(value)
            .replace(/&/g,  '&amp;')
            .replace(/</g,  '&lt;')
            .replace(/>/g,  '&gt;')
            .replace(/"/g,  '&quot;')
            .replace(/'/g,  '&#039;');
    }

    // -------------------------------------------------------------------
    // normalizeImagePath — construit le bon chemin vers l'image
    // -------------------------------------------------------------------
    function normalizeImagePath(path) {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        if (path.startsWith('asset/')) return '../' + path;
        return '../asset/images/recettes/' + path;
    }

    // -------------------------------------------------------------------
    // difficultyClass — retourne la classe CSS selon la difficulté
    // -------------------------------------------------------------------
    function difficultyClass(difficulte) {
        switch (difficulte) {
            case 'Facile':    return 'diff-facile';
            case 'Difficile': return 'diff-difficile';
            default:          return 'diff-moyen';
        }
    }

    // -------------------------------------------------------------------
    // recipeRow — construit le HTML d'une ligne de recette
    // -------------------------------------------------------------------
    function recipeRow(recipe) {
        const id         = Number(recipe.id_recette || 0);
        const titre      = escapeHtml(recipe.titre || 'Recette sans titre');
        const cuisine    = escapeHtml(recipe.nom_cuisine || '');
        const difficulte = escapeHtml(recipe.difficulte || '');
        const temps      = Number(recipe.temps_realisation_min || 0);
        const author     = escapeHtml(
            recipe.pseudo
            || ((recipe.prenom || '') + ' ' + (recipe.nom || '')).trim()
            || 'Flavoria'
        );
        const imagePath  = normalizeImagePath(String(recipe.image || ''));
        const diffClass  = difficultyClass(recipe.difficulte);
        const sousTitre  = [cuisine, 'Par ' + author].filter(Boolean).join(' · ');

        // Miniature : image si disponible, sinon icône Bootstrap
        const thumbHtml = imagePath
            ? `<img src="${imagePath}" alt="${titre}" onerror="this.parentElement.innerHTML='<i class=\\'bi bi-image\\'></i>'">`
            : `<i class="bi bi-image" aria-hidden="true"></i>`;

        return `
            <div class="menu-item">
                <div class="menu-thumb">${thumbHtml}</div>

                <div class="menu-center">
                    <a href="recipe.html?id=${id}" class="menu-name">${titre}</a>
                    <div class="menu-sub">${sousTitre}</div>
                </div>

                <div class="menu-dots" aria-hidden="true"></div>

                <div class="menu-right">
                    <div class="menu-time">
                        <i class="bi bi-clock" aria-hidden="true"></i> ${temps} min
                    </div>
                    <div class="menu-diff ${diffClass}">${difficulte}</div>
                </div>

                <button
                    class="btn-coeur"
                    data-id="${id}"
                    aria-label="Ajouter ${titre} aux favoris"
                ><i class="bi bi-heart"></i></button>
            </div>
        `;
    }

    // -------------------------------------------------------------------
    // groupByCategory — regroupe les recettes par nom_categorie
    // -------------------------------------------------------------------
    function groupByCategory(recipes) {
        const groups = {};
        recipes.forEach(function (recipe) {
            const categorie = recipe.nom_categorie || 'Autres';
            if (!groups[categorie]) groups[categorie] = [];
            groups[categorie].push(recipe);
        });
        return groups;
    }

    // -------------------------------------------------------------------
    // renderRecipes — construit et injecte le HTML dans la page
    // -------------------------------------------------------------------
    function renderRecipes(recipes) {
        if (recipes.length === 0) {
            results.innerHTML = '';
            feedback.textContent = 'Aucune recette trouvée.';
            return;
        }

        feedback.textContent = recipes.length + ' recette(s) trouvée(s).';

        // Ordre fixe : Entrée → Plat → Dessert → reste alphabétique
        const groups = groupByCategory(recipes);
        const afficherLabels = Object.keys(groups).length > 1;

        const ordreCategories = ['Entrée', 'Plat principal', 'Dessert'];

        const clesTriees = Object.keys(groups).sort(function (a, b) {
            const indexA = ordreCategories.indexOf(a);
            const indexB = ordreCategories.indexOf(b);
            // Si la catégorie est dans la liste → on utilise son index
            // Sinon → on la met à la fin, triée alphabétiquement
            if (indexA === -1 && indexB === -1) return a.localeCompare(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });

        const html = clesTriees.map(function (categorie) {
            const items = groups[categorie];
            const label = afficherLabels
                ? `<div class="menu-section-label">${escapeHtml(categorie)}</div>`
                : '';
            return `
                <div class="menu-group">
                    ${label}
                    ${items.map(recipeRow).join('')}
                </div>
            `;
        }).join('');

        results.innerHTML = html;

        // Mettre à jour l'état des cœurs via favoris.js
        mettreAJourCoeurs();
    }

    // -------------------------------------------------------------------
    // loadRecipes — appelle l'API et lance le rendu
    // -------------------------------------------------------------------
    async function loadRecipes(searchTerm) {
        const query = searchTerm ? '?q=' + encodeURIComponent(searchTerm) : '';
        feedback.textContent = 'Chargement des recettes...';
        results.innerHTML = '';

        try {
            const response = await fetch(API_URL + '/get_recipes.php' + query);

            if (!response.ok) throw new Error('Erreur HTTP ' + response.status);

            const payload = await response.json();

            if (!payload.success || !Array.isArray(payload.recipes)) {
                throw new Error('Format de réponse invalide');
            }

            renderRecipes(payload.recipes);

        } catch (err) {
            feedback.textContent = 'Impossible de charger les recettes pour le moment.';
            console.error(err);
        }
    }

    // --- Soumission du formulaire de recherche ---
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        loadRecipes(input.value.trim());
    });

    // --- Chargement initial : toutes les recettes + état des favoris ---
    loadRecipes('').then(function () {
        chargerEtatFavoris();
    });
});