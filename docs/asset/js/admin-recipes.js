let toutesLesRecettes = [];

async function initAdminRecipes() {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = 'login.html'; return; }

    const res = await fetch(`${API_URL}/authentification.php`, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();

    if (!data.success || Number(data.user.id_type_utilisateur) !== 1) {
        window.location.href = 'index.html';
        return;
    }

    chargerRecettes();
}

async function chargerRecettes() {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/get_all_recipes_admin.php`, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();

    if (!data.success) { console.error(data.message); return; }

    toutesLesRecettes = data.recipes;
    afficherRecettes(toutesLesRecettes);
}

function afficherRecettes(recipes) {
    const tbody = document.getElementById('tbody-recipes');
    tbody.innerHTML = '';

    if (recipes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Aucune recette.</td></tr>';
        return;
    }

    recipes.forEach(r => {
        const date = new Date(r.date_creation).toLocaleDateString('fr-FR');
        tbody.innerHTML += `
            <tr>
                <td>${r.id_recette}</td>
                <td>${r.titre}</td>
                <td>${r.auteur}</td>
                <td>${r.nom_categorie ?? '—'}</td>
                <td>${date}</td>
                <td>
                    <a href="edit_recipe.html?id=${r.id_recette}&from=admin"
                        class="btn btn-outline-primary me-1">Modifier</a>
                    <button class="btn btn-outline-danger"
                        onclick="supprimerRecette(${r.id_recette})">Supprimer</button>
                </td>
            </tr>
        `;
    });
}

async function supprimerRecette(id) {
    if (!confirm('Supprimer cette recette ? Cette action est irréversible.')) return;

    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/delete_recipe.php`, {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id_recette: id })
    });

    const data = await res.json();
    if (!data.success) { alert(data.message); return; }

    chargerRecettes();
}

// Recherche côté client
document.getElementById('recherche-recipe').addEventListener('input', function () {
    const terme = this.value.toLowerCase();
    const filtres = toutesLesRecettes.filter(r =>
        r.titre.toLowerCase().includes(terme) ||
        r.auteur.toLowerCase().includes(terme) ||
        (r.nom_categorie ?? '').toLowerCase().includes(terme)
    );
    afficherRecettes(filtres);
});

initAdminRecipes();

// Onglet actif selon la page courante
document.querySelectorAll('.nav-tabs .nav-link').forEach(link => {
    const page = window.location.pathname.split('/').pop();
    link.classList.remove('active');
    if (link.getAttribute('href') === page) {
        link.classList.add('active');
    }
});