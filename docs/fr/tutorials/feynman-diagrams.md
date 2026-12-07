---
source: 10e9e11a6e0e
---

# Diagrammes de Feynman

Dessinez des diagrammes de Feynman à partir de vertex et de lignes de propagateurs, construisez-les ligne par ligne pendant la présentation, et copiez le même diagramme dans un article sous forme de code TikZ-Feynman.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Diagramme de Feynman**.
2. L’éditeur s’ouvre avec e⁺e⁻ → μ⁺μ⁻ déjà dessiné. Modifiez-le, choisissez un autre processus dans **Partir de…**, ou choisissez **Vierge**.
3. Cliquez sur **Insérer**.

Pour le modifier plus tard, double-cliquez sur le diagramme, ou sélectionnez-le et cliquez sur **Modifier le diagramme…** dans le panneau de droite.

## Dessiner

La colonne de gauche contient les styles de ligne. Choisissez-en un (ou appuyez sur sa touche) et faites glisser entre deux points du canevas :

| Style | Touche | Généralement |
|---|---|---|
| Fermion | `F` | e, μ, q, t |
| Antifermion | `A` | e⁺, antiquarks |
| Photon | `P` | γ, Z, W |
| Boson chargé | | W⁺, W⁻ |
| Gluon | `G` | g |
| Scalaire | `S` | H, φ, π⁰ |
| Scalaire chargé | | H⁺, π⁺, K⁺ |
| Fantôme | | fantômes de Faddeev–Popov |
| Graviton | | gravitons |
| Simple | | n’importe quelle ligne, ou une ligne de Majorana |
| Double | | quarks lourds, états composites |

- Les nouvelles extrémités s’alignent sur une grille d’un quart de centimètre. Maintenez `Alt` pour dessiner hors de la grille.
- Terminer un glissement sur un vertex y rattache la ligne.
- Faire glisser depuis le milieu d’une ligne la coupe à cet endroit. C’est ainsi qu’on attache un photon à une ligne d’électron.
- Une deuxième ligne entre les deux mêmes vertex se courbe à l’écart de la première : une boucle se fait donc en deux glissements.
- Cliquer sur une ligne alors qu’un style est choisi lui applique ce style.

Avec **Sélection** (`V`) :

- Faites glisser un vertex pour le déplacer. Déposez-le sur un autre vertex pour fusionner les deux.
- Faites glisser une ligne pour la déplacer avec ses extrémités.
- Une ligne sélectionnée a une poignée ronde en son milieu. Faites-la glisser pour courber la ligne en arc ; elle s’aimante sur la ligne droite et sur le demi-cercle. Sur une boucle, la poignée fait pivoter la boucle et règle sa taille.
- `Delete` supprime la sélection. `Ctrl+Z` et `Ctrl+Shift+Z` annulent et rétablissent.

**Miroir** retourne le diagramme de gauche à droite, ce qui inverse le temps. **Pivoter** le fait tourner d’un quart de tour, pour passer d’une représentation en voie s à une représentation en voie t. **Ajuster** ajuste la vue au diagramme.

## Lignes et vertex

Sélectionnez une ligne pour changer son style, l’inverser (ce qui retourne sa flèche), la redresser, lui donner une étiquette et une flèche d’impulsion, la colorer, ou choisir l’étape à laquelle elle apparaît. Les étiquettes sont en TeX, comme `e^-`, `\gamma` ou `\bar{\nu}_e`, et les puces sous chaque champ insèrent les plus courantes.

Sélectionnez un vertex pour lui donner un style (un point, une tache pour une boucle ou un vertex effectif, un point barré d’une croix pour un contre-terme, un point vide ou un carré), une étiquette et sa position, ou pour ajouter une boucle qui part de lui et y revient. **Auto** dessine un point là où se rejoignent trois lignes ou plus, et rien ailleurs.

Quand rien n’est sélectionné, le panneau de droite vérifie le diagramme : il entoure tout vertex que les flèches de fermion ne traversent pas, avec autant de flèches entrantes que sortantes. Cela signifie généralement qu’une ligne est inversée. Un vertex effectif peut être laissé tel quel.

## Construction pendant la présentation

Chaque ligne a l’étape à laquelle elle apparaît. Les lignes **Dès le début** s’affichent à l’ouverture de la diapositive ; une ligne à l’étape 1 se dessine au premier appui sur →, et ainsi de suite. Un vertex apparaît avec sa première ligne, sauf si vous lui donnez sa propre étape.

- **Numéroter selon le temps** attribue des étapes aux lignes de gauche à droite.
- Chaque étape peut avoir une légende, affichée sous le diagramme à partir de cette étape et jusqu’à la légende suivante.
- **Première étape à l’étape de la diapositive** aligne les étapes du diagramme sur les autres fragments de la diapositive. Avec 2, la première étape du diagramme arrive à la deuxième étape de la diapositive.
- **Estomper les étapes précédentes** atténue ce qui est déjà dessiné, pour faire ressortir les nouvelles lignes.
- **Aperçu de la construction** dans l’éditeur fait défiler le diagramme étape par étape, comme le fera la diapositive.

Le canevas montre toujours le diagramme complet avec sa dernière légende. Un PDF imprimé contient une page par étape.

## TikZ-Feynman

**Copier TikZ-Feynman** (dans l’éditeur et dans le panneau de droite) copie le diagramme sous forme de code TikZ-Feynman, avec chaque vertex à sa position, de sorte qu’il compile avec pdfLaTeX sans avoir besoin de la mise en page LuaLaTeX :

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

Dans Parallax, les lignes courbes sont des arcs de cercle. TikZ dessine `bend left` comme une courbe proche d’un arc sans être identique : une ligne courbe autre qu’un demi-cercle peut donc rendre légèrement différemment dans LaTeX.

L’export PowerPoint dessine le diagramme sous forme d’image, avec ses étiquettes en texte brut plutôt qu’en KaTeX.
