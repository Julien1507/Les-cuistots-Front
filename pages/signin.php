<!doctype html>
<html lang="fr">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Fiche individuelle de recette</title>
</head>
<body>
    <section>
        <?php
        include 'header.html';
        ?>
    </section>
    <!--* Formulaire d'inscription -->
    <section class="signin" id="signin">
        <div class="container-fluid">
            <div class="wrapper">
                <h1>Créer un compte</h1>
                <form action="#" method="post">
                    <input type="text" name="username" placeholder="Nom d'utilisateur" required><br>
                    <input type="email" name="email" placeholder="Email" required><br>
                    <input type="password" name="password" placeholder="Mot de passe" required><br>
                    <input type="submit" value="S'inscrire">
                </form>
            </div>
        </div>
    </section>
    <section>
        <?php
        include 'footer.html';
        ?>
    </section>
</body>