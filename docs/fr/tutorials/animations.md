---
source: 64c951c08098
---

# Animations et fragments

## Animations d’entrée

Faites apparaître les éléments avec une animation lorsqu’une diapositive devient active.

1. Sélectionnez un élément.
2. Dans l’inspecteur à droite, ouvrez l’onglet **Animer** et repérez **Animation d’entrée, à l’ouverture de la diapositive**.
3. Choisissez un préréglage :

| Animation | Description |
|-----------|-------------|
| Fondu | Simple fondu d’opacité |
| Fondu vers le haut/bas/la gauche/la droite | Fondu + glissement directionnel |
| Zoom avant / Zoom arrière | Mise à l’échelle depuis une taille plus petite/plus grande |
| Glissement vers le haut/bas/la gauche/la droite | Glissement complet depuis l’extérieur de l’écran |
| Retournement X / Retournement Y | Retournement par rotation 3D |

4. Réglez la **Durée** (ms) et le **Délai** (ms).

### Exemple de résultat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Chronologie des animations

Pour contrôler précisément l’ordre des animations :

1. Choisissez **Affichage › Chronologie des animations**.
2. Un panneau de chronologie s’ouvre en bas et affiche tous les éléments animés.
3. Faites glisser les éléments pour réorganiser leur ordre.
4. Ajustez les délais pour échelonner les entrées.

## Fragments

Les fragments permettent de révéler les éléments pas à pas au sein d’une même diapositive (en avançant avec les touches fléchées ou par des clics).

1. Sélectionnez un élément.
2. Dans l’onglet **Animer** de l’inspecteur, cochez **Apparaître au clic** (un fragment reveal.js).
3. Choisissez l’animation du fragment : fondu, fondu vers le haut, surlignage, etc.
4. Définissez l’**indice du fragment** pour contrôler l’ordre d’apparition (les numéros les plus bas apparaissent en premier).

En mode présentation, chaque clic ou appui sur une flèche révèle le fragment suivant avant de passer à la diapositive suivante.

::: tip
Combinez fragments et animations d’entrée pour un maximum d’effet : le fragment détermine *quand* l’élément apparaît, et l’animation d’entrée détermine *comment* il apparaît.
:::
