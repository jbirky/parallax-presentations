---
source: 35cf438487b9
---

# Constructions géométriques

Construisez une figure à la règle et au compas avec des points, des droites et des cercles, chacun obtenu à partir des précédents. Déplacez un point et tout ce qui en dépend suit : un théorème reste vrai pendant que la figure bouge. Pendant la présentation, la construction peut se tracer d’elle-même, une ligne à la fois, chacune avec sa légende, et toute personne qui regarde une présentation partagée peut aussi déplacer les points. Chaque construction se copie en tkz-euclide pour LaTeX.

## En créer une

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Géométrie**.
2. L’éditeur s’ouvre sur la première proposition d’Euclide : un triangle équilatéral construit sur un segment. Modifiez-la, ou choisissez-en une autre dans **Partir de…** : la médiatrice au compas, le cercle circonscrit, le cercle inscrit, la droite d’Euler, le théorème de Thalès, le théorème de l’angle inscrit, les tangentes issues d’un point, ou une figure vide.
3. Cliquez sur **Insérer**.

Pour la modifier ensuite, double-cliquez sur la figure, ou sélectionnez-la et cliquez sur **Modifier la géométrie…** dans le panneau de droite.

## Tracer avec les outils

Choisissez un outil à gauche, puis cliquez sur la figure. Chaque outil attend ses clics dans l’ordre, et la ligne en haut indique quoi cliquer ensuite. L’endroit où vous cliquez détermine le point :

- Sur un point, l’outil utilise ce point.
- Là où deux droites ou cercles se coupent, il crée leur intersection.
- Sur une droite ou un cercle, il crée un point qui reste dessus.
- Partout ailleurs, il crée un point libre.

Tant qu’un outil attend son dernier clic, un aperçu estompé suit le pointeur. **Esc** recommence l’outil depuis le début.

| Outil | Cliquez |
|---|---|
| **Déplacer** | Faites glisser un point. Les points bleus sont libres ; les verts glissent le long de la droite ou du cercle sur lequel ils se trouvent. Faites glisser une zone vide pour vous déplacer, et faites défiler pour zoomer. |
| **Point** | N’importe où |
| **Intersection** | Deux droites ou cercles, le second près de l’intersection voulue |
| **Milieu** | Deux points |
| **Segment**, **Droite**, **Demi-droite** | Deux points (l’origine de la demi-droite d’abord) |
| **Perpendiculaire**, **Parallèle** | Une droite, puis le point par lequel passe la nouvelle droite |
| **Médiatrice** | Deux points |
| **Bissectrice**, **Angle** | Un point sur un côté, le sommet, un point sur l’autre côté |
| **Cercle** | Son centre, puis un point par lequel il passe |
| **Cercle par 3 points** | Trois points |
| **Polygone** | Ses sommets, puis à nouveau le premier |
| **Distance** | Deux points |
| **Supprimer** | L’élément à supprimer, avec tout ce qui en dépend |

Les autres points sont obtenus à partir de points précédents : ils ne bougent que lorsque ceux-ci bougent. Les angles s’affichent en degrés, avec un petit carré pour un angle droit. **Annuler**, **Rétablir** (Ctrl+Z, Ctrl+Shift+Z) et **Ajuster**, qui cadre la figure, se trouvent en haut.

## La construction

L’onglet **Construction** liste chaque objet dans l’ordre, en toutes lettres : « C est l’intersection de c et d ». Cliquez sur un objet pour le sélectionner, puis choisissez sa couleur, son étiquette, s’il est **Auxiliaire** (tracé fin et en pointillés, comme les arcs de compas) et s’il est **Masqué**. **Delete** ou **Backspace** supprime l’objet sélectionné. Un objet qui ne peut pas exister dans l’état actuel de la figure, comme une tangente issue d’un point situé à l’intérieur du cercle, est barré et n’est tracé que lorsqu’il redevient possible.

## Le script

L’onglet **Script** présente la même construction sous forme de texte, un objet par ligne, avec les noms de commandes anglais de GeoGebra. Modifiez-le et cliquez sur **Appliquer** :

```
A = Point(-2, -1.5)
B = Point(2, -1.5)
s = Segment(A, B)
c = Circle(A, B) {construction}
d = Circle(B, A) {construction}
C = Intersect(c, d, 0)
t = Polygon(A, B, C)
α = Angle(B, A, C)
```

| Commande | Crée |
|---|---|
| `Point(x, y)` | Un point libre |
| `PointOn(c, t)` | Un point sur une droite ou un cercle : sur un cercle, `t` est son angle en radians ; sur une droite, 0 correspond au premier point et 1 au second |
| `Intersect(a, b, n)` | L’intersection de deux droites ou cercles ; `n` (0 ou 1) choisit entre deux intersections |
| `Midpoint(A, B)` | Le milieu |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Un segment, une droite, une demi-droite d’origine A passant par B |
| `Circle(O, A)` | Le cercle de centre O passant par A |
| `Circle(A, B, C)` | Le cercle passant par trois points |
| `Perpendicular(P, l)`, `Parallel(P, l)` | La droite passant par P perpendiculaire ou parallèle à `l` ; `Perpendicular(P, A, B)` utilise la droite AB |
| `PerpendicularBisector(A, B)` | La médiatrice |
| `AngleBisector(A, B, C)` | La bissectrice de l’angle en B |
| `Polygon(A, B, C, …)` | Un polygone rempli |
| `Angle(A, B, C)` | L’angle en B, en degrés |
| `Distance(A, B)` | La distance, écrite à côté du segment |

Un nom commence par une lettre, grecque comprise, suivie de lettres, de chiffres, de `_` ou de `'`. Des noms comme `P1` et `M_a` s’affichent P₁ et Mₐ. Après une ligne, entre accolades :

- `{construction}` la trace comme auxiliaire.
- `{hidden}` ne la trace pas, mais ce qui en dépend reste tracé.
- `{dashed}` la trace en pointillés.
- `{color=red}` : red, blue, green, yellow ou purple, assortis aux couleurs de la figure, ou une couleur hexadécimale comme `#e07000`.
- `{label=P'}` lui donne une étiquette en TeX ; `{label}` étiquette une droite ou un cercle avec son nom ; `{label=none}` laisse un point sans étiquette.

Combinez-les avec des virgules : `{construction, color=blue}`. Si une ligne ne peut pas être lue, l’éditeur indique laquelle et pourquoi, et Appliquer attend qu’elle le soit.

## Construire étape par étape

Dans l’onglet **Étapes**, chaque étape montre la construction jusqu’à l’un de ses objets, et ce qui est nouveau se trace de lui-même : les droites se dessinent d’un bout à l’autre, les cercles tournent comme sous le compas, et les points et étiquettes apparaissent en fondu.

- **Une étape par ligne** crée une étape pour chaque objet après les points de départ de la figure. Un modèle commence ainsi.
- **Affichés avant la première** définit combien d’objets sont présents à l’ouverture de la diapositive.
- Le numéro d’une étape correspond au dernier objet qu’elle montre ; modifiez-le pour montrer plusieurs objets à la fois.
- La **légende** d’une étape s’affiche sous la figure. Laissée vide, elle décrit le dernier objet de l’étape, comme l’onglet Construction. Désactivez **Légendes sous la figure** pour n’en avoir aucune.
- **Une dernière étape qui masque les tracés auxiliaires** termine sur la figure achevée, sans ses lignes auxiliaires.

Cliquez sur **Aperçu de la construction** pour la parcourir comme dans la diapositive présentée (→ et ←). **Première étape à l’étape de la diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive.

Le canevas montre toujours la construction entière. Dans un PDF, chaque étape a sa propre page.

## Déplacer les points pendant la présentation

Dans une présentation projetée ou partagée, chacun peut faire glisser les points bleus et verts à chaque étape, et la figure suit comme dans l’éditeur. Sur un écran tactile, un doigt posé sur la figure déplace un point au lieu de changer de diapositive. Quand la diapositive est affichée à nouveau, la figure retrouve son état enregistré.

## Axes, grille et couleurs

Dans l’onglet **Figure** ou le panneau de droite :

- **Axes** gradue les axes x et y.
- **Grille** trace une grille, et les points libres s’y aimantent, dans l’éditeur comme pendant la présentation.
- **Pour une diapositive sombre** et **Pour une diapositive claire** définissent les couleurs. Une nouvelle figure s’accorde à la diapositive où elle se trouve.

Redimensionner l’élément sur la diapositive ne déforme jamais la figure : sa largeur fixe l’échelle, et un cadre plus haut montre davantage au-dessus et en dessous.

## Copier la figure

- **Copier en tkz-euclide**, dans le panneau de droite ou l’onglet Figure de l’éditeur, copie la figure en LaTeX pour le paquet [tkz-euclide](https://ctan.org/pkg/tkz-euclide). La construction elle-même est conservée : déplacer un point dans le LaTeX déplace le reste. Le résultat est découpé selon le même cadrage que sur la diapositive.
- **Script**, dans l’onglet Figure, copie le texte de la construction.
- L’export **PowerPoint (.pptx)** place la figure sur sa diapositive sous forme d’image.
