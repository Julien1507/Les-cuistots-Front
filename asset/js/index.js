async function chargerDernieresRecettes() {
    const grille = document.getElementById('grille-recettes');

    try {
        const response = await fetch(`${API_URL}/last_recipe.php?limite=4`);
        const data = await response.json();

        if (!data.success || !Array.isArray(data.recettes) || data.recettes.length === 0) {
            grille.innerHTML = '<p>Aucune recette disponible.</p>';
            return;
        }

        grille.innerHTML = data.recettes.map(recette => {
            const imageSrc = recette.image ? (recette.image.startsWith('http') ? recette.image : API_URL + '/uploads/' + recette.image) : '../asset/images/recettes/default.png';
            const categorie = recette.nom_categorie || '';
            const cuisine = recette.nom_cuisine || '';
            return `
            <a href="recipe.php?id=${recette.id_recette}" class="carte">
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
                    </div>
                </div>
            </a>
        `;
        }).join('');

    } catch (erreur) {
        grille.innerHTML = '<p>Erreur lors du chargement des recettes.</p>';
        console.error(erreur);
    }
}

document.addEventListener('DOMContentLoaded', chargerDernieresRecettes);