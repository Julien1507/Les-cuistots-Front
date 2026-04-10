<!doctype html>
<html lang="fr">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Accueil</title>
	<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
	<link rel="stylesheet" href="../asset/css/styles.css">
</head>
<body>
	<?php
	$page_title = "Accueil";
	include 'header.php';
	?>

	<!--* Partie Hero -->
	<main>
		<section class="hero" id="hero">
			<div class="container-fluid">
				<div class="wrapper">
					<h1>Bienvenue sur Les Cuistots</h1>
					<p>Découvrez des recettes saines et délicieuses pour tous les goûts et tous les régimes alimentaires. Que vous soyez végétarien, végan, ou que vous suiviez un régime spécifique, nous avons des recettes adaptées à vos besoins. Explorez notre collection de recettes nutritives et commencez à cuisiner dès aujourd'hui !</p>
					<a href="#cta" class="btn">Voir les recettes</a>
				</div>
			</div>
		</section>
		<!--* Partie Dernières recettes ajoutées ou les recettes les plus populaires-->
		<section class="cta" id="cta">
			<div class="container-fluid">
				<div class="wrapper">
					<a href="recettes.php"><h1>Dernières recettes ajoutées</h1></a>
					<div class="recettes">
						<a href="">
							<div class="recette">
								<img src="" alt="Image de la recette">
								<h2>Nom de la recette</h2>
								<p>Description de la recette</p>
								<p>Nutriscore :</p>
							</div>
						</a>
						<a href="">
							<div class="recette">
								<img src="" alt="Image de la recette">
								<h2>Nom de la recette</h2>
								<p>Description de la recette</p>
								<p>Nutriscore :</p>
							</div>
						</a>
						<a href="">
							<div class="recette">
								<img src="" alt="Image de la recette">
								<h2>Nom de la recette</h2>
								<p>Description de la recette</p>
								<p>Nutriscore :</p>
							</div>
						</a>
						<a href="">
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
		<!--* Partie Blog - derniers articles de blog ajoutés-->
		<section class="blog" id="blog">
			<div class="container-fluid">
				<div class="wrapper">
					<a href="blog_list.php"><h1>Nos articles récents</h1></a>
					<div class="recettes">
						<a href="">
							<div class="recette">
								<img src="" alt="Image de l'article">
								<h2>Titre de l'article</h2>
								<p>Résumé de l'article</p>
							</div>
						</a>
						<a href="">
							<div class="recette">
								<img src="" alt="Image de l'article">
								<h2>Titre de l'article</h2>
								<p>Résumé de l'article</p>
							</div>
						</a>
						<a href="">
							<div class="recette">
								<img src="" alt="Image de l'article">
								<h2>Titre de l'article</h2>
								<p>Résumé de l'article</p>
							</div>
						</a>
						<a href="">
							<div class="recette">
								<img src="" alt="Image de l'article">
								<h2>Titre de l'article</h2>
								<p>Résumé de l'article</p>
							</div>
						</a>
					</div>
				</div>
			</div>
		</section>
		<!--* Section informative (explications sur l'application) -->
		<section class="about" id="about">
			<div class="container-fluid">
				<div class="wrapper">
					<h1>À propos de notre application</h1>
					<p>Notre application a été créée pour aider les utilisateurs à trouver des recettes saines et équilibrées, tout en leur fournissant des informations nutritionnelles détaillées. Nous croyons que manger sainement ne doit pas être compliqué, et notre objectif est de rendre la recherche de recettes nutritives aussi facile que possible.</p>
					<p>Nous proposons une large gamme de recettes adaptées à tous les goûts et à tous les régimes alimentaires, que vous soyez végétarien, végan, ou que vous suiviez un régime spécifique. Chaque recette est accompagnée d'une évaluation Nutriscore pour vous aider à faire des choix éclairés.</p>
					<p>Nous sommes passionnés par la promotion d'un mode de vie sain et nous espérons que notre application vous inspirera à cuisiner et à manger de manière plus saine chaque jour.</p>
				</div>
			</div>
		</section>
	</main>

	<!--* Pied de page -->
	<?php
	include 'footer.html';
	?>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
</body>
</html>
