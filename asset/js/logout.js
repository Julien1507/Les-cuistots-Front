function logout() {
    localStorage.removeItem('token'); // supprime le token
    window.location.href = 'login.php'; // redirige vers le login
}