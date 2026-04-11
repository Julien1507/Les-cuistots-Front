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
                    <form onsubmit="register(event)">
                        <input type="text" name="nom" placeholder="Nom" id="nom" required><br>
                        <input type="text" name="prenom" placeholder="Prénom" id="prenom" required><br>
                        <input type="text" name="pseudo" placeholder="Nom d'utilisateur" id="pseudo" required><br>
                        <input type="email" name="email" placeholder="Email" id="email" required><br>
                        <input type="password" name="mot_de_passe" placeholder="Mot de passe" id="mot_de_passe" required><br>
                        <p id="erreur" style="color:red;"></p><br>
                        <input type="submit" value="S'inscrire">
                    </form>
                </div>
            </div>
        </section>
    </main>
<?php
include 'footer.html';
?>
<script src="../asset/js/config.js"></script>
<script src="../asset/js/register.js"></script>
</body>
</html>