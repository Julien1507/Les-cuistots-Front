async function includeHTML(id, fichier) {
    const response = await fetch(fichier); /* la variable contient le contenu mais n'est pas encore lisible (enveloppe fermée) */
    const html = await response.text(); /* ouverture de l'enveloppe et lecture du contenu */
    document.getElementById(id).innerHTML = html;
}

// Tu charges header et footer une seule fois ici
async function loadComponents() {
    await includeHTML('header-placeholder', '../components/header.html');
    await includeHTML('footer-placeholder', '../components/footer.html');

    initNav();
}

loadComponents();