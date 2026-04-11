<?php
$page_title = "Rechercher une recette";
include 'header.php';
?>
	<main>
		<section class="recipe-search py-5">
			<div class="container">
				<h1 class="mb-4">Rechercher une recette</h1>

				<form id="recipe-search-form" class="row g-2 mb-4" autocomplete="off">
					<div class="col-12 col-md-9">
						<input
							type="search"
							id="recipe-search-input"
							class="form-control"
							placeholder="Ex: tajine, dessert, italienne..."
						>
					</div>
					<div class="col-12 col-md-3 d-grid">
						<button type="submit" class="btn btn-dark">Rechercher</button>
					</div>
				</form>

				<p id="recipes-feedback" class="text-muted mb-3"></p>
				<div id="recipes-results" class="row g-3"></div>
			</div>
		</section>
	</main>

<?php
include 'footer.html';
?>
<script src="../asset/js/config.js"></script>
<script src="../asset/js/recipe_list.js"></script>
</body>
</html>