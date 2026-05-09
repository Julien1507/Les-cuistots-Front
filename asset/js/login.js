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
            window.location.href = '../pages/index.html';
            return;
        }

        resultat.innerText = 'Erreur : ' + (data.message || 'Connexion impossible.');
    } catch (error) {
        resultat.innerText = 'Erreur reseau : impossible de contacter le serveur.';
    }
}