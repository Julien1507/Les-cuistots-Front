<?php
$page_title = "Créer un compte";
include 'header.php';
?>
    <main>
        <!--* Formulaire d'inscription -->
        <section class="signin" id="signin">
            <div class="container-fluid">
                <div class="wrapper">
                    <h1>Créer un compte</h1>
                    <form method="post">
                        <input type="text" name="nom" placeholder="Nom" required><br>
                        <input type="text" name="prenom" placeholder="Prénom" required><br>
                        <input type="text" name="pseudo" placeholder="Nom d'utilisateur" required><br>
                        <input type="email" name="email" placeholder="Email" required><br>
                        <input type="password" name="mot_de_passe" placeholder="Mot de passe" required><br>
                        <input type="submit" value="S'inscrire">
                    </form>
                </div>
            </div>
        </section>
    </main>
<?php
include 'footer.html';
?>
</body>
</html>