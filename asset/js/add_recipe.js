// Gestion des ingrédients
document.getElementById('addIngredient').addEventListener('click', function () {
    const container = document.getElementById('ingredients-container');
    container.innerHTML += `
        <div class="ingredient-bloc d-flex gap-2 mb-2">
            <input type="text"   class="form-control" name="ingredient_nom[]"      placeholder="Ingrédient" required>
            <input type="number" class="form-control" name="ingredient_quantite[]" placeholder="Quantité"   min="0" step="0.1">
            <input type="text"   class="form-control" name="ingredient_unite[]"    placeholder="Unité (g, ml...)">
            <button type="button" class="btn btn-danger btn-remove">✕</button>
        </div>
    `;
});

// Gestion des étapes
document.getElementById('addEtape').addEventListener('click', function () {
    const container = document.getElementById('etapes-container');
    const numero = container.querySelectorAll('.etape-bloc').length + 1;
    container.innerHTML += `
        <div class="etape-bloc mb-2">
            <label>Étape ${numero}</label>
            <textarea class="form-control" name="etape_description[]" rows="2" placeholder="Description de l'étape" required></textarea>
            <input type="number" class="form-control mt-1" name="etape_duree[]" placeholder="Durée (minutes)" min="0">
            <button type="button" class="btn btn-danger btn-remove mt-1">✕ Supprimer</button>
        </div>
    `;
});

// Suppression d'un bloc (ingrédient ou étape)
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-remove')) {
        e.target.closest('div').remove();
    }
});