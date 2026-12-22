// Gestion du bouton "Ajouter aux favoris" sur la fiche recette

// On attend l'événement "recipeReady" émis par recipe.js
// car le data-recipe-id est injecté de manière asynchrone
document.addEventListener('recipeReady', function () {

    const favoriteButton = document.getElementById('favorite-btn');
    const feedback       = document.getElementById('favorite-feedback');

    if (!favoriteButton) return;

    const recipeId  = Number(favoriteButton.dataset.recipeId || 0);
    const authToken = localStorage.getItem('token') || localStorage.getItem('authToken');

    // On utilise API_URL défini dans config.js (pas d'URL en dur)
    const favoritesApiUrl = API_URL + '/favorites.php';

    let favoriteState = false;

    // --- Mettre à jour l'apparence du bouton selon l'état ---
    function renderButtonState() {
        if (favoriteState) {
            favoriteButton.textContent = 'Retirer des favoris';
            favoriteButton.classList.remove('btn-outline-danger');
            favoriteButton.classList.add('btn-danger');
        } else {
            favoriteButton.textContent = 'Ajouter aux favoris';
            favoriteButton.classList.remove('btn-danger');
            favoriteButton.classList.add('btn-outline-danger');
        }
    }

    // --- Désactiver le bouton avec un message (utilisateur non connecté, erreur...) ---
    function disableButton(message) {
        favoriteButton.disabled = true;
        favoriteButton.classList.remove('btn-danger', 'btn-outline-danger');
        favoriteButton.classList.add('btn-secondary');
        if (feedback) feedback.textContent = message;
    }

    // --- Récupérer l'état favori actuel depuis l'API ---
    async function loadFavoriteState() {
        const response = await fetch(
            favoritesApiUrl + '?recipe_id=' + encodeURIComponent(recipeId),
            {
                method: 'GET',
                headers: { 'Authorization': 'Bearer ' + authToken }
            }
        );

        if (!response.ok) throw new Error('Impossible de charger l\'état favori.');

        const payload = await response.json();
        favoriteState = Boolean(payload.is_favorite);
        renderButtonState();
    }

    // --- Basculer l'état favori (ajouter / retirer) ---
    async function toggleFavorite() {
        const response = await fetch(favoritesApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + authToken
            },
            body: JSON.stringify({
                recipe_id: recipeId,
                action: 'toggle'
            })
        });

        if (!response.ok) throw new Error('Impossible de mettre à jour le favori.');

        const payload = await response.json();
        favoriteState = Boolean(payload.is_favorite);
        renderButtonState();

        if (feedback) {
            feedback.textContent = favoriteState
                ? 'Recette ajoutée aux favoris.'
                : 'Recette retirée des favoris.';
        }
    }

    // --- Vérifications avant de tout lancer ---

    if (recipeId <= 0) {
        disableButton('Identifiant de recette invalide.');
        return;
    }

    if (!authToken) {
        // Au clic : afficher la modale au lieu d'un message sous le bouton
        favoriteButton.addEventListener('click', function () {
            const modal = new bootstrap.Modal(document.getElementById('modal-connexion'));
            modal.show();
        });
        return;
    }

    // Charger l'état initial
    loadFavoriteState().catch(function () {
        disableButton('Erreur lors du chargement des favoris.');
    });

    // Écouter le clic
    favoriteButton.addEventListener('click', function () {
        toggleFavorite().catch(function () {
            if (feedback) feedback.textContent = 'Une erreur est survenue. Réessayez.';
        });
    });

});