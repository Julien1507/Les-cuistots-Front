/* Démo GitHub Pages : réponses locales de démonstration, sans connexion au backend. */
(function () {
  const originalFetch = window.fetch.bind(window);
  const recipes = [
    { id_recette: 1, titre: 'Tiramisu maison', difficulte: 'Moyen', temps_realisation_min: 35, image: 'asset/images/recettes/tiramisu.jpg', nom_categorie: 'Dessert', nom_cuisine: 'Italienne', pseudo: 'Camille', description: 'Un tiramisu crémeux au café, simple à préparer et parfait à partager.' },
    { id_recette: 2, titre: 'Tarte Tatin', difficulte: 'Moyen', temps_realisation_min: 55, image: 'asset/images/recettes/tartetatin.jpg', nom_categorie: 'Dessert', nom_cuisine: 'Française', pseudo: 'Nina', description: 'Pommes fondantes et caramel doré dans une pâte croustillante.' },
    { id_recette: 3, titre: 'Tajine d’agneau', difficulte: 'Difficile', temps_realisation_min: 90, image: 'asset/images/recettes/tajineAgneau.jpg', nom_categorie: 'Plat principal', nom_cuisine: 'Marocaine', pseudo: 'Yanis', description: 'Un plat mijoté parfumé aux épices et aux légumes.' },
    { id_recette: 4, titre: 'Rouleaux de printemps', difficulte: 'Facile', temps_realisation_min: 30, image: 'asset/images/recettes/springrolls.jpg', nom_categorie: 'Entrée', nom_cuisine: 'Vietnamienne', pseudo: 'Léa', description: 'Des rouleaux frais, croquants et garnis de légumes.' },
    { id_recette: 5, titre: 'Soupe à l’oignon', difficulte: 'Facile', temps_realisation_min: 45, image: 'asset/images/recettes/soupeoignon.jpg', nom_categorie: 'Entrée', nom_cuisine: 'Française', pseudo: 'Maxime', description: 'La recette réconfortante gratinée au fromage.' },
    { id_recette: 6, titre: 'Soupe miso', difficulte: 'Facile', temps_realisation_min: 20, image: 'asset/images/recettes/soupemiso.jpg', nom_categorie: 'Entrée', nom_cuisine: 'Japonaise', pseudo: 'Aya', description: 'Une soupe légère au miso, tofu et algues.' },
    { id_recette: 7, titre: 'Som tam', difficulte: 'Moyen', temps_realisation_min: 25, image: 'asset/images/recettes/somtam.jpg', nom_categorie: 'Entrée', nom_cuisine: 'Thaïlandaise', pseudo: 'Noé', description: 'Salade de papaye verte fraîche et relevée.' },
    { id_recette: 8, titre: 'Risotto aux champignons', difficulte: 'Moyen', temps_realisation_min: 40, image: 'asset/images/recettes/risottochampi.jpg', nom_categorie: 'Plat principal', nom_cuisine: 'Italienne', pseudo: 'Inès', description: 'Un risotto crémeux aux champignons de saison.' },
    { id_recette: 9, titre: 'Ramen au poulet', difficulte: 'Moyen', temps_realisation_min: 50, image: 'asset/images/recettes/ramenpoulet.jpg', nom_categorie: 'Plat principal', nom_cuisine: 'Japonaise', pseudo: 'Hugo', description: 'Un bol généreux de nouilles, poulet et bouillon maison.' }
  ];

  function json(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  window.fetch = function (resource, options) {
    const url = typeof resource === 'string' ? resource : resource.url;
    if (!url || !url.includes('/Lescuistots-Backend/api/')) return originalFetch(resource, options);

    const endpoint = new URL(url, window.location.href);
    const name = endpoint.pathname.split('/').pop();
    if (name === 'last_recipe.php') return Promise.resolve(json({ success: true, recettes: recipes }));
    if (name === 'get_recipes.php') {
      const query = (endpoint.searchParams.get('q') || '').toLocaleLowerCase('fr');
      const filtered = query
        ? recipes.filter(recipe => `${recipe.titre} ${recipe.nom_cuisine} ${recipe.nom_categorie}`.toLocaleLowerCase('fr').includes(query))
        : recipes;
      return Promise.resolve(json({ success: true, recipes: filtered }));
    }
    if (name === 'get_recipe.php') {
      const recipe = recipes.find(item => item.id_recette === Number(endpoint.searchParams.get('id')));
      if (!recipe) return Promise.resolve(json({ success: false, message: 'Recette introuvable.' }, 404));
      return Promise.resolve(json({ success: true, recipe: {
        meta: { ...recipe, nb_personnes: 4, auteur_pseudo: recipe.pseudo },
        ingredients: [
          { nom_ingredient: 'Ingrédient de démonstration', quantite: 200, unite: 'g' },
          { nom_ingredient: 'Assaisonnement', quantite: 1, unite: 'pincée' }
        ],
        steps: [
          { description: 'Préparez les ingrédients et installez votre plan de travail.', duree_min: 10 },
          { description: 'Suivez les étapes de la recette et ajustez l’assaisonnement.', duree_min: recipe.temps_realisation_min },
          { description: 'Servez et partagez votre plat.', duree_min: 5 }
        ]
      } }));
    }
    if (name === 'favorites.php') return Promise.resolve(json({ ok: true, favorites: [], is_favorite: false }));
    if (name === 'authentification.php') return Promise.resolve(json({ success: false, message: 'Mode démo' }));
    return Promise.resolve(json({ success: false, ok: false, message: 'Cette action nécessite le backend et est désactivée dans la démo.' }, 503));
  };

  document.addEventListener('DOMContentLoaded', function () {
    const notice = document.createElement('aside');
    notice.className = 'demo-notice';
    notice.textContent = 'Démo statique — données d’exemple. Les connexions et envois ne sont pas actifs.';
    document.body.prepend(notice);
  });
}());
