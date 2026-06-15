// favoris.js — gestion du cœur favori sur les cartes recettes

const token = localStorage.getItem('token') || localStorage.getItem('authToken');

// Ensemble des ids favoris de l'utilisateur (chargé une seule fois)
let idsFavoris = new Set();

// Charger les favoris depuis l'API et colorier les cœurs
async function chargerEtatFavoris() {
    if (!token) return; // pas connecté → on ne fait rien

    try {
        const res = await fetch(API_URL + '/favorites.php', {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await res.json();
        const ids = data.favorites || [];
        idsFavoris = new Set(ids.map(Number));
        mettreAJourCoeurs();
    } catch (err) {
        console.error('Impossible de charger les favoris :', err);
    }
}

// Mettre à jour l'apparence de tous les cœurs de la page
function mettreAJourCoeurs() {
    document.querySelectorAll('.btn-coeur').forEach(btn => {
        const id = Number(btn.dataset.id);

        if (idsFavoris.has(id)) {
            // Favori actif : cœur plein orange
            btn.innerHTML = '<i class="bi bi-heart-fill" style="color: #C95F0A;"></i>';
            btn.title = 'Retirer des favoris';
        } else {
            // Pas favori : cœur vide
            btn.innerHTML = '<i class="bi bi-heart"></i>';
            btn.title = 'Ajouter aux favoris';
        }
    });
}

// Basculer le favori au clic sur un cœur
async function toggleFavoriCarte(btn) {
    if (!token) {
        alert('Connectez-vous pour ajouter des favoris.');
        return;
    }

    const id = Number(btn.dataset.id);
    const action = idsFavoris.has(id) ? 'remove' : 'add';

    try {
        const res = await fetch(API_URL + '/favorites.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ recipe_id: id, action: action })
        });
        const data = await res.json();

        if (data.ok) {
            if (data.is_favorite) {
                idsFavoris.add(id);
            } else {
                idsFavoris.delete(id);
            }
            mettreAJourCoeurs();
        }
    } catch (err) {
        console.error('Erreur toggle favori :', err);
    }
}

// Délégation d'événement — fonctionne même si les cartes sont ajoutées dynamiquement
document.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn-coeur');
    if (btn) {
        e.preventDefault();
        toggleFavoriCarte(btn);
    }
});