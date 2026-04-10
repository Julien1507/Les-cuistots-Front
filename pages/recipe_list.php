<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rechercher un recette</title>
</head>
<body>
    <?php
    $page_title = "Rechercher une recette";
    include 'header.php';
    ?>
    <main>
        <!--* Barre de recherche -->
        <section class="searchbar" id="searchbar">
            <div class="container-fluid">
                <div class="wrapper">
                    <h1>Rechercher une recette</h1>
                    <form action="#" method="get">
                        <input type="search" name="search" placeholder="Entrez le nom de la recette ou un ingrédient..." value="<?php echo htmlspecialchars($_GET['search'] ?? ''); ?>" required>
                        <input type="submit" value="Rechercher">
                    </form>
                </div>
            </div>
        </section>
        <!--* Résultats de la recherche -->
        <section class="results" id="results">
            <div class="container-fluid">
                <div class="wrapper">
                    <h1>Résultats de la recherche</h1>
                    <div class="recettes">
                        <a href="recipe.php?id=1">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h2>Nom de la recette</h2>
                                <p>Description de la recette</p>
                                <p>Nutriscore :</p>
                            </div>
                        </a>
                        <a href="recipe.php?id=2">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h2>Nom de la recette</h2>
                                <p>Description de la recette</p>
                                <p>Nutriscore :</p>
                            </div>
                        </a>
                        <a href="recipe.php?id=3">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h2>Nom de la recette</h2>
                                <p>Description de la recette</p>
                                <p>Nutriscore :</p>
                            </div>
                        </a>
                        <a href="recipe.php?id=4">
                            <div class="recette">
                                <img src="" alt="Image de la recette">
                                <h2>Nom de la recette</h2>
                                <p>Description de la recette</p>
                                <p>Nutriscore :</p>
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
</body>
</html>