async function login() {
    const email = document.getElementById('email').value;
    const mdp = document.getElementById('mdp').value;

    const response = await fetch('http://localhost/LBD/LesCuistots/Lescuistots-Backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mdp })
    });

    const data = await response.json();

    if (data.success) {
        document.getElementById('resultat').innerText = 'Connecté ! Token : ' + data.token;
    } else {
        document.getElementById('resultat').innerText = 'Erreur : ' + data.message;
    }
}