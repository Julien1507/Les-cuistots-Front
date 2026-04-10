<!doctype html>
<html lang="fr">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Fiche individuelle de recette</title>
</head>
<body>
    <?php
    $page_title = "Fiche de recette";
    include 'header.php';
    ?>
    <main>
        <!--* Fiche individuelle de recette -->
        <section class="recipe" id="recipe">
            <div class="container-fluid">
                <div class="wrapper">
                    <h1>Nom de la recette</h1>
                    <img src="" alt="Image de la recette">
                    <p>Description détaillée de la recette, les étapes de préparation, les ingrédients nécessaires, etc.</p>
                    <p>Nutriscore :</p>
                    <!-- Bouton pour ajouter à ses favoris -->
                    <button
                        type="button"
                        id="favorite-btn"
                        class="btn btn-outline-danger"
                        data-recipe-id="<?php echo (int)($_GET['id'] ?? 0); ?>"
                    >
                        Ajouter aux favoris
                    </button>
                    <p id="favorite-feedback" class="mt-2"></p>
                </div>
            </div>
        </section>
        <!-- Liens vers d'autres recettes -->
        <section>
            <div class="container-fluid">
                <div class="wrapper">
                    <h2>Ces recettes pourraient également vous intéresser</h2>
                    <div class="recettes">
                        <a href="">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h3>Nom de la recette similaire 1</h3>
                            </div>
                        </a>
                        <a href="">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h3>Nom de la recette similaire 2</h3>
                            </div>
                        </a>
                        <a href="">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h3>Nom de la recette similaire 3</h3>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <?php
    include 'footer.html';
    ?>
    <script src="../asset/js/script.js"></script>