<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rechercher un recette</title>
</head>
<body>
    <!--* Barre de recherche -->
    <section class="searchbar" id="searchbar">
        <div class="container">
            <div class="wrapper">
                <h1>Rechercher une recette</h1>
                <form action="#" method="get">
                    <input type="search" name="search" placeholder="Entrez le nom de la recette ou un ingrédient..." value="<?php echo htmlspecialchars($_GET['search'] ?? ''); ?>" required>
                    <input type="submit" value="Rechercher">
                </form>
            </div>
        </div>
    </section>
    
</body>
</html>