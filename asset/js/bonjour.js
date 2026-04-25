async function afficherBienvenue() {
  // 1. On récupère le token sauvegardé lors de la connexion
const token = localStorage.getItem('token');

  // 2. Si pas de token → l'utilisateur n'est pas connecté, on arrête
if (!token) return;

try {
    // 3. On appelle ton API authentification.php en envoyant le token
    const response = await fetch('http://cuistots-back/api/authentification.php', {
    method: 'GET',
    headers: {
        'Authorization': 'Bearer ' + token  // On envoie le token ici
    }
    });

    const data = await response.json();

    // 4. Si le token est valide, on affiche le nom
    if (data.success) {
    const nom = data.user.nom;
    document.getElementById('message-bienvenue').textContent = 'Bonjour ' + nom + ' !';
    }

} catch (erreur) {
    console.error('Erreur lors de la vérification du token :', erreur);
}
}

// On lance la fonction dès que la page est chargée
afficherBienvenue();