// Vérifie que l'utilisateur est admin, puis charge le dashboard
async function initBackOffice() {
    const token = localStorage.getItem('token');

    // Pas de token → redirige vers login
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Vérifie le rôle via authentification.php
    const res = await fetch(`${API_URL}/authentification.php`, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();

    // Pas admin → redirige vers accueil
    if (!data.success || Number(data.user.id_type_utilisateur) !== 1) {
        window.location.href = 'index.html';
        return;
    }

    // Admin confirmé → charge les stats
    chargerDashboard();
}

async function chargerDashboard() {
    const token = localStorage.getItem('token');

    const res = await fetch(`${API_URL}/get_dashboard_stats.php`, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();

    if (!data.success) {
        console.error('Erreur dashboard :', data.message);
        return;
    }

    // --- Stats ---
    document.getElementById('stat-recettes').textContent = data.stats.nb_recettes;
    document.getElementById('stat-utilisateurs').textContent = data.stats.nb_utilisateurs;

    // --- Dernières recettes ---
    const tbodyRecettes = document.getElementById('tbody-recettes');
    tbodyRecettes.innerHTML = '';
    data.dernieres_recettes.forEach(r => {
        const date = new Date(r.date_creation).toLocaleDateString('fr-FR');
        tbodyRecettes.innerHTML += `
            <tr>
                <td>${r.id_recette}</td>
                <td>${r.titre}</td>
                <td>${r.pseudo}</td>
                <td>${date}</td>
            </tr>
        `;
    });

    // --- Derniers utilisateurs ---
    const tbodyUsers = document.getElementById('tbody-utilisateurs');
    tbodyUsers.innerHTML = '';
    data.derniers_utilisateurs.forEach(u => {
        const date = new Date(u.date_inscription).toLocaleDateString('fr-FR');
        const statut = u.actif ? '<span class="badge bg-success">Actif</span>' : '<span class="badge bg-secondary">Inactif</span>';
        tbodyUsers.innerHTML += `
            <tr>
                <td>${u.id_utilisateur}</td>
                <td>${u.pseudo}</td>
                <td>${u.email}</td>
                <td>${date}</td>
                <td>${statut}</td>
            </tr>
        `;
    });
}

// Lancement
initBackOffice();

// Onglet actif selon la page courante
document.querySelectorAll('.nav-tabs .nav-link').forEach(link => {
    const page = window.location.pathname.split('/').pop();
    link.classList.remove('active');
    if (link.getAttribute('href') === page) {
        link.classList.add('active');
    }
});