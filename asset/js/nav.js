    async function initNav() {
    const navAuth = document.getElementById('nav-auth');
    const token = localStorage.getItem('token');

    if (!token) {
        navAuth.style.visibility = 'visible'; // pas de token, on affiche direct
        return;
    }

    try {
        const response = await fetch(`${API_URL}/authentification.php`, {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await response.json();

        if (data.success && data.user) {
            renderLoggedIn(data.user);
        } else {
            localStorage.removeItem('token');
        }
    } catch (error) {
        console.error('Erreur nav :', error);
    }

    navAuth.style.visibility = 'visible'; //  on affiche une fois que c'est prêt

function renderLoggedIn(user) {
    const navAuth = document.getElementById('nav-auth');
    const pseudo = user.pseudo || user.prenom || 'Mon profil';
    const adminLink = Number(user.id_type_utilisateur) === 1
        ? `<li class="nav-item"><a href="back-office.php" class="nav-link text-info">⚙ Admin</a></li>`
        : '';

    navAuth.innerHTML = `
        <li class="nav-item"><a href="profile.html" class="nav-link">Mon profil</a></li>
        <li class="nav-item"><a href="#" class="nav-link text-warning" onclick="logout()">Déconnexion</a></li>
    `;
}


}