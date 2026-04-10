<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Test Login</title>
</head>
<body>
    <?php
    $page_title = "Blog";
    include 'header.php';
    ?>
    <main>
        <section class="blog" id="blog">
            <div class="container-fluid">
                <div class="wrapper">
                    <h1>Mon Blog</h1>
                    <p>Bienvenue sur notre blog de recettes ! Chaque semaine, nous partageons de nouvelles idées culinaires et des conseils pour améliorer vos plats préférés tout en respectant les principes de la cuisine saine.</p>
                    <div class="blog-list row">
                        <a href="#">
                            <div class="blog-post col-md-12">
                                <img src="" alt="">
                                <h2>Recette de la semaine : Salade de quinoa aux légumes grillés</h2>
                                <p>Découvrez notre recette de salade de quinoa aux légumes grillés, parfaite pour un déjeuner léger et nutritif. Cette recette est riche en protéines végétales et en fibres, idéale pour une alimentation équilibrée.</p>
                                <p>Date de publication : 15 avril 2023</p>
                            </div>
                        </a>
                        <a href="#">
                            <div class="blog-post col-md-12">
                                <img src="" alt="">
                                <h2>Les bienfaits de la cuisine végétarienne</h2>
                                <p>Explorez les nombreux avantages de la cuisine végétarienne pour votre santé et l'environnement. Nous vous présentons des recettes savoureuses et faciles à préparer pour intégrer plus de plats végétariens dans votre alimentation.</p>
                                <p>Date de publication : 22 avril 2023</p>
                            </div>
                        </a>
                        <a href="#">
                            <div class="blog-post col-md-12">
                                <img src="" alt="">
                                <h2>Conseils pour cuisiner avec des ingrédients locaux</h2>
                                <p>Apprenez à cuisiner avec des ingrédients locaux pour soutenir les producteurs de votre région et réduire votre empreinte carbone. Nous partageons des astuces pour trouver les meilleurs produits de saison et les intégrer dans vos recettes.</p>
                                <p>Date de publication : 29 avril 2023</p>
                            </div>
                        </a>
                        <a href="#">
                            <div class="blog-post col-md-12">
                                <img src="" alt="">
                                <h2>Comment faire un smoothie vert parfait</h2>
                                <p>Découvrez comment préparer un smoothie vert parfait, riche en vitamines et en minéraux. Nous vous donnons des conseils sur les meilleurs ingrédients à utiliser et comment équilibrer les saveurs pour un résultat délicieux.</p>
                                <p>Date de publication : 6 mai 2023</p>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    </main>
    <!-- TODO: ajouter une pagination -->
    <?php
    include 'footer.html';
    ?>
</body>
</html>