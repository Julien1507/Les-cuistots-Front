
const authToken = localStorage.getItem('token');

fetch(`${API_URL}/authentification.php`, {
    headers: { 'Authorization': `Bearer ${authToken}` } // le token reçu au login
})
.then(res => res.json())
.then(data => {
    if (!data.success) {
        window.location.href = 'login.html'; // redirige si pas connecté
    }
});


/* pour sécurisuer une page html : 
    <script src="asset/js/auth.js"></script>
    après le body
*/