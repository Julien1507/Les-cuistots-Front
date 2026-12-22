/* function logout() {
    localStorage.removeItem('token'); // supprime le token
    window.location.href = 'index.php'; // redirige vers l'index
} */

    async function logout() {
    const token = localStorage.getItem('token');
    console.log('token:', token); // 👈 vérifie que le token est bien récupéré

    const response = await fetch(`${API_URL}/logout.php`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    console.log('réponse:', data); // 👈 vérifie la réponse du back

    localStorage.removeItem('token');
    window.location.href = '../pages/login.html';
}
