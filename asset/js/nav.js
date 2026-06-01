document.addEventListener('DOMContentLoaded', async function () {
    console.log('nav.js chargé');/*  */
    const token = localStorage.getItem('token');
    console.log('token :', token); /*  */
    if (!token) return; // rien à faire, les liens par défaut sont déjà là

    try {
        const response = await fetch(`${API_URL}/authentification.php`, {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await response.json();
        console.log('data :', data);

        if (data.success && data.user) {
            renderLoggedIn(data.user);
        } else {
            localStorage.removeItem('token'); // token expiré, on nettoie
        }
    } catch (error) {
        console.error('Erreur nav :', error);
    }
});