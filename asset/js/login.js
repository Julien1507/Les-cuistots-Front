async function login() {
    const email = document.getElementById('email').value;
    const mdp = document.getElementById('mdp').value;

    const response = await fetch(`${API_URL}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mdp })
    });

    const data = await response.json();

    if (data.success) {
        localStorage.setItem('token', data.token); // stocke le token
        window.location.href = 'index.php'; // redirige
        document.getElementById('resultat').innerText = 'Erreur : ' + data.message;
    }
}