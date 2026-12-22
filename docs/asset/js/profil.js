const token = localStorage.getItem('token');

// --- Charger les infos du profil ---
async function loadProfil() {
    const response = await fetch(`${API_URL}/get_profile.php`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (!data.success) {
        afficherMessage('Impossible de charger le profil.', 'danger');
        return;
    }

    document.getElementById('nom').value            = data.user.nom;
    document.getElementById('prenom').value         = data.user.prenom;
    document.getElementById('pseudo').value         = data.user.pseudo;
    document.getElementById('email').value          = data.user.email;
    const date = new Date(data.user.date_inscription);
    document.getElementById('date-inscription').textContent = `Membre depuis le ${date.toLocaleDateString('fr-BE')}`;
}

// --- Soumettre le formulaire ---
document.getElementById('profil-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const response = await fetch(`${API_URL}/update_profile.php`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nom:    document.getElementById('nom').value,
            prenom: document.getElementById('prenom').value,
            pseudo: document.getElementById('pseudo').value,
            email:  document.getElementById('email').value,
        })
    });

    const data = await response.json();

    if (data.success) {
        afficherMessage('Profil mis à jour !', 'success');
    } else {
        afficherMessage(data.message, 'danger');
    }
});

// --- Afficher un message de retour ---
function afficherMessage(texte, type) {
    const el = document.getElementById('profil-message');
    el.className = `alert alert-${type} mt-3`;
    el.textContent = texte;
}

// --- Lancement ---
loadProfil();

// --- Modifier le mot de passe ---
document.getElementById('password-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const response = await fetch(`${API_URL}/update_password.php`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            ancien_mdp:    document.getElementById('ancien-mdp').value,
            nouveau_mdp:   document.getElementById('nouveau-mdp').value,
            confirmer_mdp: document.getElementById('confirmer-mdp').value,
        })
    });

    const data = await response.json();

    if (data.success) {
        afficherMessagePassword('Mot de passe mis à jour !', 'success');
        document.getElementById('password-form').reset();
    } else {
        afficherMessagePassword(data.message, 'danger');
    }
});

function afficherMessagePassword(texte, type) {
    const el = document.getElementById('password-message');
    el.className = `alert alert-${type} mt-3`;
    el.textContent = texte;
}

// --- Charger les recettes de l'utilisateur ---
async function loadMesRecettes() {
    const response = await fetch(`${API_URL}/get_my_recipes.php`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    const container = document.getElementById('mes-recettes-liste');

    if (!data.success || data.recipes.length === 0) {
        container.innerHTML = '<p>Vous n\'avez pas encore ajouté de recettes.</p>';
        return;
    }

    container.innerHTML = data.recipes.map(recipe => `
        <div class="card mb-3">
            <div class="card-body d-flex justify-content-between align-items-center">
                <div>
                    <h5 class="card-title mb-1">${recipe.titre}</h5>
                    <small class="text-muted">${recipe.nom_categorie ?? ''} · ${recipe.nom_cuisine ?? ''} · ${recipe.temps_realisation_min ?? '?'} min</small>
                </div>
                <div class="btn-container">
                    <a href="recipe.html?id=${recipe.id_recette}" class="btn btn-outline-primary">Voir</a>
                    <a href="edit_recipe.html?id=${recipe.id_recette}" class="btn btn-primary">Modifier</a>
                </div>
            </div>
        </div>
    `).join('');
}

// --- Charger les recettes au clic sur l'onglet ---
document.addEventListener('shown.bs.tab', function (e) {
    const onglet = e.target.getAttribute('href');
    if (onglet === '#recettes') {
        loadMesRecettes();
    }
    if (onglet === '#favoris') {
        loadMesFavoris();
    }
});

// --- Charger les recettes favorites de l'utilisateur ---
async function loadMesFavoris() {
    const container = document.getElementById('mes-favoris-liste');
    container.innerHTML = '<p>Chargement...</p>';

    try {
        const response = await fetch(`${API_URL}/favorites.php`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        const ids = data.favorites || [];

        if (ids.length === 0) {
            container.innerHTML = '<p>Vous n\'avez pas encore de recettes favorites.</p>';
            return;
        }

        const recettes = await Promise.all(
            ids.map(id =>
                fetch(`${API_URL}/get_recipe.php?id=` + id)
                    .then(r => r.json())
                    .then(p => p.success ? p.recipe.meta || p.recipe : null)
                    .catch(() => null)
            )
        );

        const recettesFiltrees = recettes.filter(Boolean);

        if (recettesFiltrees.length === 0) {
            container.innerHTML = '<p>Impossible de charger vos favoris.</p>';
            return;
        }

        container.innerHTML = recettesFiltrees.map(recipe => `
            <div class="card mb-3" id="favori-card-${recipe.id_recette}">
                <div class="card-body d-flex justify-content-between align-items-center">
                    <div>
                        <h5 class="card-title mb-1">${recipe.titre}</h5>
                        <small class="text-muted">
                            ${recipe.nom_categorie ?? ''} · ${recipe.nom_cuisine ?? ''} · ${recipe.temps_realisation_min ?? '?'} min
                        </small>
                    </div>
                    <div class="d-flex gap-2">
                        <a href="recipe.html?id=${recipe.id_recette}" class="btn btn-outline-primary">Voir</a>
                        <button
                            class="btn btn-danger js-supprimer-favori"
                            data-id="${recipe.id_recette}"
                        >✕</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Écouter les clics sur les boutons supprimer
        container.querySelectorAll('.js-supprimer-favori').forEach(btn => {
            btn.addEventListener('click', async function () {
                const idRecette = Number(this.dataset.id);
                try {
                    const res = await fetch(`${API_URL}/favorites.php`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ recipe_id: idRecette, action: 'remove' })
                    });
                    const data = await res.json();
                    if (data.ok) {
                        document.getElementById('favori-card-' + idRecette)?.remove();
                        if (container.querySelectorAll('.card').length === 0) {
                            container.innerHTML = '<p>Vous n\'avez pas encore de recettes favorites.</p>';
                        }
                    }
                } catch (err) {
                    console.error(err);
                }
            });
        });

    } catch (err) {
        container.innerHTML = '<p class="text-danger">Erreur lors du chargement des favoris.</p>';
        console.error(err);
    }
}