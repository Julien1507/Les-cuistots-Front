fetch('http://localhost/back/login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email, mdp: mdp })
})
.then(res => res.json())
.then(data => {
    if (data.success) {
        window.location.href = 'dashboard.html';
    } else {
        console.log(data.message); // "Email ou mot de passe incorrect"
    }
});