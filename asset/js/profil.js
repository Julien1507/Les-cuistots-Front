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