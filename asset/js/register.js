async function register(event) {
     // Empêche le rechargement automatique de la page lors de l'envoi du formulaire
    event.preventDefault(); 

    // Récupération des valeurs saisies par l'utilisateur
    const nom = document.getElementById('nom').value;
    const prenom = document.getElementById('prenom').value;
    const pseudo = document.getElementById('pseudo').value;
    const email = document.getElementById('email').value;
    const mdp = document.getElementById('mot_de_passe').value;

    // Envoi des données à l'API via une requête POST
    const response = await fetch(`${API_URL}/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, prenom, pseudo, email, mdp })
    });

     // Conversion de la réponse JSON en objet JavaScript
    const data = await response.json();

    if (data.success) {
        window.location.href = 'login.html';
    } else {
        document.getElementById('erreur').innerText = data.message;
    }
}


/* checkbox afficher mdp */
const passwordInput = document.getElementById('mdp');
const toggleButton = document.getElementById('togglePassword');

toggleButton.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.textContent = 'Masquer';
    } else {
        passwordInput.type = 'password';
        toggleButton.textContent = 'Afficher';
    }
});