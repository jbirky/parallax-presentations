---
source: 3eb440adbca5
---

# Intégrations HTML et p5.js

Intégrez directement sur vos diapositives du contenu interactif sur mesure : visualisations D3, animations canvas, HTML quelconque ou sketches p5.js.

## Intégration HTML / D3

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Intégration**, cliquez sur **D3** (ou sur **HTML** pour une page vide).
2. Un éditeur de code s’ouvre avec un nuage de points D3 de départ.
3. Écrivez le HTML valide de votre choix : le contenu s’affiche dans une iframe isolée (sandbox).
4. Cliquez sur **Appliquer** pour l’insérer. L’élément s’affiche en direct sur la diapositive.

Le HTML intégré est entièrement autonome. Il fonctionne en mode présentation, dans les fichiers exportés et dans les liens partagés. Les scripts externes (D3, Three.js, etc.) peuvent être chargés depuis un CDN.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Contenu modifiable

Une intégration peut garder ses textes et ses nombres dans un bloc JSON plutôt que dans son script. Parallax affiche alors ce bloc sous forme de formulaire, pour que chacun puisse modifier le texte sans lire le code. Les intégrations du modèle Revue de conception fonctionnent ainsi.

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

Double-cliquez sur une intégration dotée d’un bloc de contenu, ou cliquez sur **Modifier le contenu…** dans le panneau de droite, pour ouvrir le formulaire à côté d’un aperçu de l’intégration. L’onglet **Code** contient toujours la page entière. Le formulaire affiche :

- chaque mot ou phrase comme un champ de texte, chaque nombre comme un champ numérique, et chaque valeur vrai ou faux comme une case à cocher ;
- une liste de mots ou de nombres avec un élément par ligne ;
- une liste d’enregistrements, comme `parts` ci-dessus, sous forme de tableau : une colonne par champ, avec des boutons pour ajouter, déplacer et supprimer des lignes ;
- un groupe de champs, `{ … }`, sous forme de ses champs, en retrait.

Deux clés facultatives permettent d’ajuster le formulaire. Les clés qui commencent par `$` ne sont pas affichées comme des champs :

- `"$labels": { "dv": "Δv (km/s)" }` donne un nom à un champ. Sans libellé, `altitudeKm` s’affiche « Altitude km ».
- `"$choices": { "status": ["Open", "In work", "Closed"] }` transforme un champ en menu partout où il apparaît.

Définissez le texte avec `textContent`, et non `innerHTML`, pour qu’un `<` saisi dans le formulaire s’affiche tel quel.

### Construction clic par clic

Une intégration peut se construire au fil des clics sur sa diapositive, comme le font les schémas de Parallax. Dans le panneau de droite, réglez **Étapes** sur le nombre de clics nécessaires, et **Première étape à l’étape de la diapositive** si d’autres éléments de la diapositive apparaissent d’abord. Son script reçoit les clics via `parallax` :

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- Dessinez l’apparence de chaque étape, quelle que soit l’étape précédente : revenir en arrière sur une diapositive passe directement à sa dernière étape.
- Une présentation charge les intégrations de toutes les diapositives à son ouverture : lancez donc une animation dans `onShow`, et non au chargement de la page.
- Dans l’éditeur, l’intégration est affichée à sa dernière étape.
- `parallax.step`, `parallax.steps` et `parallax.shown` indiquent où elle en est.

## Sketches p5.js

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Intégration**, cliquez sur **p5.js**.
2. Un éditeur de code s’ouvre avec la bibliothèque p5.js déjà chargée.
3. Écrivez votre sketch p5.js avec `setup()` et `draw()`.
4. Cliquez sur **Appliquer**. Le sketch s’affiche en direct sur la diapositive.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Astuces

- Les intégrations HTML reçoivent `EMBED_WIDTH` et `EMBED_HEIGHT` comme variables globales JavaScript : utilisez-les pour dimensionner votre canvas de façon adaptative.
- Cliquez sur le bouton **Aperçu de la diapositive** dans le panneau de droite pour tester votre intégration en mode présentation sans parcourir toute la présentation.
- Les intégrations prennent en charge la souris en mode présentation : effets de survol, gestionnaires de clic et défilement fonctionnent tous dans l’iframe.
- Une intégration vide signifie généralement que son script a échoué. La console de votre navigateur en indique la raison, et `render_slide` d’un agent IA liste les erreurs, avec leurs lignes, ainsi que toute bibliothèque qui n’a pas été chargée.
- Les intégrations HTML et les sketches p5 peuvent lire les jeux de données de la présentation avec `parallax.datasets.query("name")`, dans l’éditeur comme en présentation. Voir [Jeux de données en direct](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
