// Ce script gère la soumission du formulaire de connexion.
fetch('http://localhost/back/login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email, mdp: mdp })
})
.then(res => res.json())
.then(data => {
    if (data.success) {
        window.location.href = 'dashboard.html';
    } else {
        console.log(data.message); // "Email ou mot de passe incorrect"
    }
});

/** Ce script gère l'état du bouton "Ajouter aux favoris" 
 * sur la page de détails de la recette. Il vérifie si l'utilisateur 
 * est connecté, récupère l'état actuel des favoris pour la recette, 
 * et permet à l'utilisateur de basculer cet état en cliquant sur le bouton. 
 * Les retours d'état sont affichés à l'utilisateur via un élément de feedback.
*/
document.addEventListener("DOMContentLoaded", function () {
	const favoriteButton = document.getElementById("favorite-btn");
	const feedback = document.getElementById("favorite-feedback");

	if (!favoriteButton) {
		return;
	}

	const recipeId = Number(favoriteButton.dataset.recipeId || 0);
	const authToken = localStorage.getItem("token") || localStorage.getItem("authToken");
	const favoritesApiUrl = "/Lescuistots-Backend/api/favorites.php";

	let favoriteState = false;

	function renderButtonState() {
		if (favoriteState) {
			favoriteButton.textContent = "Retirer des favoris";
			favoriteButton.classList.remove("btn-outline-danger");
			favoriteButton.classList.add("btn-danger");
		} else {
			favoriteButton.textContent = "Ajouter aux favoris";
			favoriteButton.classList.remove("btn-danger");
			favoriteButton.classList.add("btn-outline-danger");
		}
	}

	function disableButton(message) {
		favoriteButton.disabled = true;
		favoriteButton.classList.remove("btn-danger", "btn-outline-danger");
		favoriteButton.classList.add("btn-secondary");
		if (feedback) {
			feedback.textContent = message;
		}
	}

	async function loadFavoriteState() {
		const response = await fetch(
			favoritesApiUrl + "?recipe_id=" + encodeURIComponent(recipeId),
			{
				method: "GET",
				headers: {
					Authorization: "Bearer " + authToken,
				},
			}
		);

		if (!response.ok) {
			throw new Error("Unable to fetch favorite state");
		}

		const payload = await response.json();
		favoriteState = Boolean(payload.is_favorite);
		renderButtonState();
	}

	async function toggleFavorite() {
		const response = await fetch(favoritesApiUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + authToken,
			},
			body: JSON.stringify({
				recipe_id: recipeId,
				action: "toggle",
			}),
		});

		if (!response.ok) {
			throw new Error("Unable to update favorite");
		}

		const payload = await response.json();
		favoriteState = Boolean(payload.is_favorite);
		renderButtonState();

		if (feedback) {
			feedback.textContent = favoriteState
				? "Recette ajoutee aux favoris."
				: "Recette retiree des favoris.";
		}
	}

	if (recipeId <= 0) {
		disableButton("Impossible de trouver l'identifiant de la recette.");
		return;
	}

	if (!authToken) {
		disableButton("Connectez-vous pour ajouter cette recette aux favoris.");
		return;
	}

	loadFavoriteState().catch(function () {
		disableButton("Une erreur est survenue lors du chargement des favoris.");
	});

	favoriteButton.addEventListener("click", function () {
		toggleFavorite().catch(function () {
			if (feedback) {
				feedback.textContent = "Une erreur est survenue lors de la mise a jour.";
			}
		});
	});
});
