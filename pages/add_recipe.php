<?php
session_start();
$page_title = "Ajouter une recette";
require 'C:/wamp64/www/Lescuistots-Backend/db.php';
include 'header.php';
// Récupérer la liste des types de cuisines pour le select
$query = "SELECT id_cuisine, nom_cuisine FROM cuisine ORDER BY nom_cuisine";
$stmt = $pdo->prepare($query);
$stmt->execute();
$cuisines = $stmt->fetchAll(PDO::FETCH_ASSOC);
// Récupérer la liste des catégories pour le select
$query = "SELECT id_categorie, nom_categorie FROM categorie_recette ORDER BY nom_categorie";
$stmt = $pdo->prepare($query);
$stmt->execute();
$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

?>

<main>
    <section id="add-recipe">
        <div class="container-fluid">
            <div class="wrapper">
                <h1>Ajouter une recette</h1>
                <form action="http://cuistots-backend/api/add_recipe.php" method="POST" enctype="multipart/form-data">
                    <!-- Image -->
                    <div class="mb-3">
                        <label for="image" class="form-label">Image de la recette</label>
                        <input type="file" class="form-control" id="image" name="image" accept="image/*">
                    </div>

                    <!-- Titre -->
                    <div class="mb-3">
                        <label for="titre" class="form-label">Titre de la recette</label>
                        <input type="text" class="form-control" id="titre" name="titre" required>
                    </div>

                    <!-- Cuisine -->
                    <div class="mb-3">
                        <label for="id_cuisine" class="form-label">Cuisine</label>
                        <select class="form-control" id="id_cuisine" name="id_cuisine" required>
                            <option value="">-- Choisir --</option>
                            <!-- À remplir dynamiquement depuis la BDD -->
                            <?php foreach ($cuisines as $cuisine): ?>
                                <option value="<?php echo $cuisine['id_cuisine']; ?>">
                                    <?php echo htmlspecialchars($cuisine['nom_cuisine']); ?>
                                </option>
                            <?php endforeach; ?>

                        </select>
                    </div>

                    <!-- Catégorie -->
                    <div class="mb-3">
                        <label for="id_categorie" class="form-label">Catégorie</label>
                        <select class="form-control" id="id_categorie" name="id_categorie" required>
                            <option value="">-- Choisir --</option>
                            <!-- À remplir dynamiquement depuis la BDD -->
                            <?php foreach ($categories as $categorie): ?>
                                <option value="<?php echo $categorie['id_categorie']; ?>">
                                    <?php echo htmlspecialchars($categorie['nom_categorie']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <!-- Difficulté -->
                    <div class="mb-3">
                        <label for="difficulte" class="form-label">Difficulté</label>
                        <select class="form-control" id="difficulte" name="difficulte">
                            <option value="Facile">Facile</option>
                            <option value="Moyen">Moyen</option>
                            <option value="Difficile">Difficile</option>
                        </select>
                    </div>

                    <!-- Budget -->
                    <div class="mb-3">
                        <label for="budget" class="form-label">Budget</label>
                        <select class="form-control" id="budget" name="budget">
                            <option value="Économique">Économique</option>
                            <option value="Moyen">Moyen</option>
                            <option value="Élevé">Élevé</option>
                        </select>
                    </div>

                    <!-- Temps de réalisation -->
                    <div class="mb-3">
                        <label for="temps_realisation_min" class="form-label">Temps de réalisation (minutes)</label>
                        <input type="number" class="form-control" id="temps_realisation_min" name="temps_realisation_min" min="1">
                    </div>

                    <!-- Temps de cuisson -->
                    <div class="mb-3">
                        <label for="temps_cuisson_min" class="form-label">Temps de cuisson (minutes)</label>
                        <input type="number" class="form-control" id="temps_cuisson_min" name="temps_cuisson_min" min="0">
                    </div>

                    <!-- Ingrédients -->
                    <div class="mb-3">
                        <h2>Ingrédients</h2>
                        <div id="ingredients-container">
                            <!-- Les blocs ingrédients sont ajoutés ici par JS -->
                        </div>
                        <button type="button" id="addIngredient" class="btn btn-secondary mt-2">+ Ajouter un ingrédient</button>
                    </div>

                    <!-- Étapes -->
                    <div class="mb-3">
                        <h2>Étapes de préparation</h2>
                        <div id="etapes-container">
                            <!-- Les blocs étapes sont ajoutés ici par JS -->
                        </div>
                        <button type="button" id="addEtape" class="btn btn-secondary mt-2">+ Ajouter une étape</button>
                    </div>

                    <button type="submit" class="btn btn-primary">Ajouter la recette</button>
                </form>
            </div>
        </div>
    </section>
</main>

<?php include 'footer.html'; ?>
<script src="../asset/js/add_recipe.js"></script>
<script src="../asset/js/config.js"></script>
<script src="../asset/js/authentification.js"></script>
</body>
</html>