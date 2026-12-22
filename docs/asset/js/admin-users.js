let tousLesUtilisateurs = [];

async function initAdminUsers() {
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

    chargerUtilisateurs();
}

async function chargerUtilisateurs() {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/get_users.php`, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();

    if (!data.success) { console.error(data.message); return; }

    tousLesUtilisateurs = data.users;
    afficherUtilisateurs(tousLesUtilisateurs);
}

function afficherUtilisateurs(users) {
    const tbody = document.getElementById('tbody-users');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Aucun utilisateur.</td></tr>';
        return;
    }

    users.forEach(u => {
        const date = new Date(u.date_inscription).toLocaleDateString('fr-FR');
        const statut = u.actif == 1
            ? '<span class="badge bg-success">Actif</span>'
            : '<span class="badge bg-secondary">Inactif</span>';

        tbody.innerHTML += `
            <tr>
                <td>${u.id_utilisateur}</td>
                <td>${u.pseudo}</td>
                <td>${u.nom} ${u.prenom}</td>
                <td>${u.email}</td>
                <td>${u.nom_type}</td>
                <td>${statut}</td>
                <td>
                    <button class="btn btn-outline-primary me-1"
                        onclick="ouvrirModaleModifier(${u.id_utilisateur})">Modifier</button>
                    <button class="btn btn-outline-danger"
                        onclick="supprimerUtilisateur(${u.id_utilisateur})">Supprimer</button>
                </td>
            </tr>
        `;
    });
}

// Ouvre la modale vide pour créer
function ouvrirModaleCreer() {
    document.getElementById('modale-titre').textContent = 'Créer un utilisateur';
    document.getElementById('input-nom').value = '';
    document.getElementById('input-prenom').value = '';
    document.getElementById('input-pseudo').value = '';
    document.getElementById('input-email').value = '';
    document.getElementById('input-role').value = '2';
    document.getElementById('input-actif').value = '1';
    document.getElementById('input-password').value = '';
    document.getElementById('input-id').value = '';
    document.getElementById('champ-password').style.display = 'block';
    document.getElementById('label-password').textContent = 'Mot de passe *';
    new bootstrap.Modal(document.getElementById('modale-user')).show();
}

// Ouvre la modale pré-remplie pour modifier
function ouvrirModaleModifier(id) {
    const u = tousLesUtilisateurs.find(u => u.id_utilisateur == id);
    if (!u) return;

    document.getElementById('modale-titre').textContent = 'Modifier l\'utilisateur';
    document.getElementById('input-id').value = u.id_utilisateur;
    document.getElementById('input-nom').value = u.nom;
    document.getElementById('input-prenom').value = u.prenom;
    document.getElementById('input-pseudo').value = u.pseudo;
    document.getElementById('input-email').value = u.email;
    document.getElementById('input-role').value = u.id_type_utilisateur ?? 2;
    document.getElementById('input-actif').value = u.actif;
    document.getElementById('input-password').value = '';
    document.getElementById('champ-password').style.display = 'block';
    document.getElementById('label-password').textContent = 'Nouveau mot de passe (laisser vide pour ne pas changer)';

    new bootstrap.Modal(document.getElementById('modale-user')).show();
}

async function sauvegarderUtilisateur() {
    const token = localStorage.getItem('token');

    const id = document.getElementById('input-id').value;
    const payload = {
        nom:                document.getElementById('input-nom').value.trim(),
        prenom:             document.getElementById('input-prenom').value.trim(),
        pseudo:             document.getElementById('input-pseudo').value.trim(),
        email:              document.getElementById('input-email').value.trim(),
        id_type_utilisateur: parseInt(document.getElementById('input-role').value),
        actif:              parseInt(document.getElementById('input-actif').value),
        mot_de_passe:       document.getElementById('input-password').value.trim(),
    };

    if (id) payload.id_utilisateur = parseInt(id);

    const res = await fetch(`${API_URL}/save_user.php`, {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!data.success) { alert(data.message); return; }

    // Ferme la modale et recharge
    bootstrap.Modal.getInstance(document.getElementById('modale-user')).hide();
    chargerUtilisateurs();
}

async function supprimerUtilisateur(id) {
    if (!confirm('Supprimer cet utilisateur ? Cette action est irréversible.')) return;

    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/delete_user.php`, {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id_utilisateur: id })
    });

    const data = await res.json();
    if (!data.success) { alert(data.message); return; }

    chargerUtilisateurs();
}

// Recherche côté client
document.getElementById('recherche-user').addEventListener('input', function () {
    const terme = this.value.toLowerCase();
    const filtres = tousLesUtilisateurs.filter(u =>
        u.pseudo.toLowerCase().includes(terme) ||
        u.email.toLowerCase().includes(terme) ||
        u.nom.toLowerCase().includes(terme) ||
        u.prenom.toLowerCase().includes(terme)
    );
    afficherUtilisateurs(filtres);
});

initAdminUsers();

// Onglet actif selon la page courante
document.querySelectorAll('.nav-tabs .nav-link').forEach(link => {
    const page = window.location.pathname.split('/').pop();
    link.classList.remove('active');
    if (link.getAttribute('href') === page) {
        link.classList.add('active');
    }
});