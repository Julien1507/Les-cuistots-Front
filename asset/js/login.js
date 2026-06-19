/**
 * Authentifie un utilisateur.
 * Envoie l'email et le mot de passe à l'API puis
 * stocke le token de connexion en cas de succès */
async function login() {
    const email = document.getElementById('email').value;
    const mdp = document.getElementById('mdp').value;
    const resultat = document.getElementById('resultat');

    try {
        // Envoi des identifiants au serveur
        const response = await fetch(`${API_URL}/login.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, mdp })
        });

        // Conversion de la réponse JSON en objet JavaScript
        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.token); // Sauvegarde du token de session
            sessionStorage.setItem('loginSuccessMessage', 'Connexion réussie. Bienvenue sur Flavoria !');
            window.location.href = '../pages/index.html';
            return;
        }

        resultat.innerText = 'Erreur : ' + (data.message || 'Connexion impossible.');
    } catch (error) {
        resultat.innerText = 'Erreur reseau : impossible de contacter le serveur.';
    }
}


/* Affiche un message de succès après une connexion réussie */
function afficherMessageSuccesLogin() {
    const messageElement = document.getElementById('message-bienvenue');

    if (!messageElement) {
        return;
    }

    const message = sessionStorage.getItem('loginSuccessMessage');

    if (!message) {
        return;
    }

    messageElement.innerText = message;
    sessionStorage.removeItem('loginSuccessMessage');
}

afficherMessageSuccesLogin();


/* checkbox afficher mdp */

const passwordInput = document.getElementById('mdp');
const togglePassword = document.getElementById('togglePassword');

togglePassword.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        togglePassword.textContent = 'Masquer';
    } else {
        passwordInput.type = 'password';
        togglePassword.textContent = 'Afficher';
    }
});