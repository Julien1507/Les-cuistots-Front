<?php
$page_title = "Back Office"; // à remplacer par le titre de la page
include 'header.php';
?>

	<main>
        <!--* Navigation -->
		<section class="" id="">
			<div class="container-fluid">
				<div class="wrapper">
					<nav>
						<ul>
							<li><a href="#dashboard">Tableau de bord</a></li>
							<li><a href="#recipes">Gestion des recettes</a></li>
                            <li><a href="#blog">Gestion du blog</a></li>
							<li><a href="#users">Gestion des utilisateurs</a></li>
						</ul>
					</nav>
				</div>
			</div>
		</section>
        <!--* Dashboard -->
        <section class="" id="dashboard">
            <div class="container-fluid"></div>
                <div class="wrapper">
                    <h1>Tableau de bord</h1>
                    <p>Bienvenue dans le back office de votre site de recettes ! Ici, vous pouvez gérer vos recettes, vos articles de blog, et vos utilisateurs. Utilisez la navigation ci-dessus pour accéder aux différentes sections du back office.</p>
                    <h2>Statistiques</h2>

                </div>
            </div>
        </section>
        <!--* Gestion des recettes -->
        <section class="" id="recipes">
            <div class="container-fluid"></div>
                <div class="wrapper">
                    <h1>Gestion des recettes</h1>
                    <p>Dans cette section, vous pouvez ajouter, modifier, ou supprimer des recettes. Cliquez sur le bouton ci-dessous pour ajouter une nouvelle recette.</p>
                    <a href="" class="btn">Ajouter une recette</a>
                </div>
            </div>
        </section>
        <!--* Gestion du blog -->
        <section class="" id="blog">
            <div class="container-fluid"></div>
                <div class="wrapper">
                    <h1>Gestion du blog</h1>
                    <p>Dans cette section, vous pouvez ajouter, modifier, ou supprimer des articles de blog. Cliquez sur le bouton ci-dessous pour ajouter un nouvel article.</p>
                    <a href="" class="btn">Ajouter un article de blog</a>
                </div>
            </div>
        </section>
        <!--* Gestion des utilisateurs -->
        <section class="" id="users">
            <div class="container-fluid"></div>
                <div class="wrapper">
                    <h1>Gestion des utilisateurs</h1>
                    <p>Dans cette section, vous pouvez gérer les comptes utilisateurs de votre site. Cliquez sur le bouton ci-dessous pour ajouter un nouvel utilisateur.</p>
                    <a href="" class="btn">Ajouter un utilisateur</a>
                </div>
            </div>
        </section>

	</main>

<!--* Pied de page -->
<?php
include 'footer.html';
?>
</body>
</html>