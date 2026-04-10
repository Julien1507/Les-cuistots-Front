<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Me connecter</title>
</head>

<body>
    <?php
    $page_title = "Me connecter";
    include 'header.php';
    ?>
    <main>
        <!-- Formulaire de connexion -->
        <section class="container">
            <h1>Me connecter</h1>
            <div class="mb-3">
                <label for="email" class="form-label">Email :</label>
                <div class="input-group">
                    <span class="input-group-text" id="basic-addon1">@</span>
                    <input type="email" name="email" id="email" placeholder="Email" class="form-control">
                </div>
            </div>
            <div class="mb-3">
                <label for="mdp" class="form-label">Mot de passe :</label>
                <div class="input-group">
                    <input type="password" name="mdp" id="mdp" placeholder="Mot de passe" class="form-control">
                </div>
                <span class="form-text">Texte d'aide</span>
            </div>
            <button type="submit" class="btn btn-primary" onclick="login()">Me connecter</button>

            <p id="resultat"></p>
        </section>
    </main>


    <?php
    include 'footer.html';
    ?>

    <script src="../asset/js/config.js"></script>
    <script src="../asset/js/login.js"></script>
</body>
</html>