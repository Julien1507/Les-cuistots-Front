<!doctype html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="../asset/css/styles.css"> 
</head>
<body>
    <!--* En-tête -->
    <header>
        <nav class="navbar navbar-expand-sm bg-dark navbar-dark nav-custom">
            <div class="container-fluid">
                <a class="navbar-brand" href="index.php"><img src="" alt="Logo"></a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#collapsibleNavbar">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="collapsibleNavbar">
                    <ul class="navbar-nav">
                        <li class="nav-item"><a href="index.php" class="nav-link">Accueil</a></li>
                        <li class="nav-item"><a href="recipe_list.php" class="nav-link">Recettes</a></li>
                        <li class="nav-item"><a href="blog_list.php" class="nav-link">Blog</a></li>
                        <li class="nav-item"><a href="signin.php" class="nav-link">Inscription</a></li>
                        <li class="nav-item"><a href="login.php" class="nav-link">Connexion</a></li>
                        <li class="nav-item"><a href="#" class="nav-link" onclick="logout()">Déconnexion</a></li>
                        <li class="nav-item"><a href="profile.php" class="nav-link">Profil</a></li>
                        <li class="nav-item"><a href="contact.php" class="nav-link">Contact</a></li>
                        <li class="nav-item"><a href="back-office.php" class="nav-link">Admin</a></li>
                        <li class="nav-item"><a href="add_recipe.php" class="nav-link">Ajouter une recette</a></li>
                    </ul>
                </div>
            </div>
        </nav>
    </header>
<script src="../asset/js/config.js"></script>
<script src="../asset/js/logout.js"></script>