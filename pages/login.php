<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Test Login</title>
</head>

<body>
    <section>
        <?php
        include 'header.html';
        ?>
    </section>
    <h1>Test Login</h1>

    <input type="email" id="email" placeholder="Email"><br>
    <input type="password" id="mdp" placeholder="Mot de passe"><br>
    <button onclick="login()">Se connecter</button>

    <p id="resultat"></p>
    
    <section>
        <?php
        include 'footer.html';
        ?>
    </section>

    <script src="../asset/js/config.js"></script>
    <script src="../asset/js/login.js"></script>
</body>
</html>