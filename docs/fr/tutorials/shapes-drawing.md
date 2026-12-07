---
source: 669f5967a6f3
---

# Formes et dessin

Cette page présente les formes, les icônes, les repères numérotés, le dessin à main levée, les compositions non figuratives et les grilles modulaires, ainsi que le déplacement, la disposition et le groupement de tout élément sur une diapositive.

## Insérer des formes

1. Cliquez sur **Forme** dans la barre d’outils.
2. Choisissez parmi : **Rectangle**, **Rectangle arrondi**, **Cercle**, **Triangle**, **Losange**, **Flèche**, **Étoile** ou **Ligne**.
3. La forme apparaît sur la diapositive. Faites-la glisser pour la déplacer, et faites glisser ses poignées pour la redimensionner.

## Propriétés des formes

Sélectionnez une forme pour la configurer dans le panneau de droite :

- **Remplissage** : sélecteur de couleur, ou « aucun » pour la transparence
- **Contour** : couleur et épaisseur de la bordure
- **Opacité** : de 0 (transparent) à 1 (entièrement opaque)
- **Texte** : ajoute un libellé à l’intérieur de la forme
- **Coins arrondis** : rayon des coins pour les rectangles

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/shapes.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Icônes

1. Cliquez sur **Forme** dans la barre d’outils. Sous **Icônes**, saisissez du texte dans **Rechercher des icônes…** pour filtrer la liste (`arrow`, `star`, `user`).
2. Cliquez sur une icône pour la placer sur la diapositive.

Sélectionnez-la pour régler sa **Couleur** et son **Trait** (épaisseur des lignes) dans le panneau de droite. Les icônes sont dessinées avec des lignes : elles restent nettes à toutes les tailles. Faites glisser un coin pour les redimensionner.

## Repères

Un repère est un cercle numéroté qui sert à désigner des parties d’une figure (« 1 », « 2 », « 3 ») pour les commenter dans l’ordre.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Formes et mise en page**, cliquez sur **Repère**.
2. Chaque nouveau repère prend le numéro suivant sur la diapositive. Faites-le glisser sur la partie de la figure qu’il désigne.

Sélectionnez un repère pour modifier son **Numéro**, sa **Taille de police**, sa **Couleur du texte** et la **Couleur** du cercle dans le panneau de droite. Pour afficher les repères un par un, attribuez-leur des fragments (voir [Animations et fragments](./animations.md)).

## Dessin à main levée

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Formes et mise en page**, cliquez sur **Dessiner**.
2. Choisissez une couleur et une épaisseur de trait dans la barre d’outils, qui affiche les réglages du stylo pendant que vous dessinez.
3. Dessinez directement sur la diapositive.
4. Cliquez sur **Terminé** (ou appuyez sur `Escape`) pour arrêter de dessiner.

Les traits dessinés sont des éléments SVG que vous pouvez sélectionner, déplacer et supprimer comme n’importe quel autre élément.

## Compositions non figuratives

Inspirées du Bauhaus et de De Stijl : des lignes, des cercles et des aplats pour composer une diapositive.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Formes et mise en page**, ouvrez **Lignes et filets**.
2. Choisissez une ligne, un cercle ou un aplat. Il apparaît sur la diapositive.
3. Chaque élément peut être sélectionné, déplacé et modifié comme n’importe quelle forme.

## Grille modulaire

Crée une grille de formes identiques qui sert de structure.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Formes et mise en page**, ouvrez **Grille modulaire**.
2. Choisissez une grille : 2 × 2 carrés, 3 × 2 ou 4 × 3 rectangles, 3 × 3 cercles, 4 × 2 cartes, ou une bande de 6 × 1.
3. Les formes de la grille sont placées sur la diapositive en lignes et en colonnes.
4. Attribuez du contenu à chaque case selon vos besoins.

## Déplacer, redimensionner et faire pivoter

Cela fonctionne pour tous les éléments, pas seulement les formes :

- **Faites glisser** un élément pour le déplacer ; les touches fléchées le décalent de 1 px, ou de 10 px avec `Shift`.
- **Faites glisser une poignée** pour le redimensionner. Maintenez `Shift` sur une poignée d’angle pour conserver ses proportions.
- **Faites glisser la poignée de rotation** pour le faire pivoter. Maintenez `Shift` pour pivoter par pas de 15°.
- Pour des valeurs exactes, l’onglet **Format** de l’inspecteur indique la position, la taille et la rotation sous **Organiser**.

## Plans

Lorsque des éléments se chevauchent, faites un clic droit sur l’un d’eux, ou choisissez **Format › Organiser**, pour **Mettre au premier plan**, **Avancer**, **Reculer** et **Mettre à l’arrière-plan**.

## Groupement

Sélectionnez plusieurs éléments (`Shift`-clic) et appuyez sur `Ctrl+G` pour les grouper, afin qu’ils se déplacent et se redimensionnent ensemble. `Ctrl+Shift+G` les dissocie. Ces deux commandes sont aussi disponibles dans le menu du clic droit et dans la barre d’outils.
