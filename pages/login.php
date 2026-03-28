<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Test Login</title>
</head>
<?php
include 'header.html';
?>
<body>
    <h1>Test Login</h1>

    <input type="email" id="email" placeholder="Email"><br>
    <input type="password" id="mdp" placeholder="Mot de passe"><br>
    <button onclick="login()">Se connecter</button>

    <p id="resultat"></p>
    
    <?php
    include 'footer.html';
    ?>

    <script src="../asset/js/config.js"></script>
    <script src="../asset/js/login.js"></script>
</body>
</html>