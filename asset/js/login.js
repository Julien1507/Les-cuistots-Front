console.log('API_URL au démarrage:', typeof API_URL, API_URL);
async function login() {
    const email = document.getElementById('email').value;
    const mdp = document.getElementById('mdp').value;
    const resultat = document.getElementById('resultat');

    try {
        const response = await fetch(`${API_URL}/login.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, mdp })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.token);
            sessionStorage.setItem('loginSuccessMessage', 'Connexion réussie. Bienvenue sur Les Cuistots !');
            window.location.href = '../pages/index.html';
            return;
        }

        resultat.innerText = 'Erreur : ' + (data.message || 'Connexion impossible.');
    } catch (error) {
        resultat.innerText = 'Erreur reseau : impossible de contacter le serveur.';
    }
}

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