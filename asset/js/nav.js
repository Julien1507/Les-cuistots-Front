async function initNav() {
    const navAuth = document.getElementById('nav-auth');
    const token = localStorage.getItem('token');

    if (!token) {
        navAuth.style.visibility = 'visible'; // pas de token, on affiche direct
        setActiveNavLink();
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
    setActiveNavLink();

    function renderLoggedIn(user) {
        const navAuth = document.getElementById('nav-auth');
        const adminLink = Number(user.id_type_utilisateur) === 1
            ? `<li class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle text-info" href="#" role="button" data-bs-toggle="dropdown">
                        Admin
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item" href="back-office.html">Dashboard</a></li>
                        <li><a class="dropdown-item" href="admin-users.html">Utilisateurs</a></li>
                        <li><a class="dropdown-item" href="admin-recipes.html">Recettes</a></li>
                    </ul>
            </li>`
            : '';

        navAuth.innerHTML = `
            ${adminLink}
            <li class="nav-item"><a href="profile.html" class="nav-link">Mon profil</a></li>
            <li class="nav-item"><a href="#" class="nav-link text-warning" onclick="logout()">Déconnexion</a></li>
        `;
    }

}

function setActiveNavLink() {
    // 1. Récupère le nom du fichier courant depuis l'URL
    //    Ex: "/pages/recipe_list.html" → "recipe_list"
    const pageCourante = window.location.pathname
        .split('/')       // ["", "pages", "recipe_list.html"]
        .pop()            // "recipe_list.html"
        .replace('.html', ''); // "recipe_list"

    // 2. Sélectionne tous les liens qui ont un data-page
    const liens = document.querySelectorAll('.nav-link[data-page]');

    // 3. Pour chaque lien, compare son data-page avec la page courante
    liens.forEach(lien => {
        if (lien.dataset.page === pageCourante) {
            lien.classList.add('active');
        }
    });
}