async function chargerDernieresRecettes() {
    const grille = document.getElementById('grille-recettes');

    try {
        const response = await fetch(`${API_URL}/last_recipe.php?limite=9`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.recettes) || data.recettes.length === 0) {
            grille.innerHTML = '<p>Aucune recette disponible.</p>';
            return;
        }

        grille.innerHTML = data.recettes.map(recette => {
            const imageSrc = recette.image
    ? (recette.image.startsWith('http') ? recette.image : '../' + recette.image) : '../asset/images/recettes/default.png';
            const categorie = recette.nom_categorie || '';
            const cuisine = recette.nom_cuisine || '';
            return `
            <a href="recipe.html?id=${recette.id_recette}" class="carte">
                <img
                    src="${imageSrc}"
                    alt="${recette.titre}"
                    class="carte-img"
                    onerror="this.src='../asset/images/recettes/default.png'"
                >
                <div class="carte-body">
                    <div class="carte-meta">
                        <span class="meta-cats">${categorie}${categorie && cuisine ? ' • ' : ''}${cuisine}</span>
                        <span class="temps">
                            <i class="ti ti-clock" aria-hidden="true"></i>
                            ${recette.temps_realisation_min ?? '?'} min
                        </span>
                    </div>
                    <p class="carte-titre">${recette.titre}</p>
                    <div class="carte-footer">
                        <span class="difficulte">${recette.difficulte ?? ''}</span>
                        <button class="btn-coeur" data-id="${recette.id_recette}" title="Ajouter aux favoris">🤍</button>
                    </div>
                </div>
            </a>
        `;
        }).join('');

    } catch (erreur) {
        grille.innerHTML = '<p>Erreur lors du chargement des recettes.</p>';
        mettreAJourCoeurs();
        console.error(erreur);
    }
}

document.addEventListener('DOMContentLoaded', chargerDernieresRecettes);
chargerDernieresRecettes().then(() => chargerEtatFavoris());