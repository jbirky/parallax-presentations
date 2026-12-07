---
source: 37e038de3b53
---

# Graphes

Tracez des fonctions, des courbes, des points et des régions ombrées sur une diapositive, en les saisissant comme dans Desmos. Les curseurs modifient le graphe en direct et, pendant la présentation, vous et votre public pouvez le déplacer, zoomer et lire les valeurs sur une courbe.

## Créer un graphe

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Graphe 2D**.
2. Saisissez des expressions dans la liste de gauche, une par ligne. L’aperçu à droite montre le graphe tel qu’il apparaîtra sur la diapositive.
3. Cliquez sur **Insérer**.

Pour le modifier ensuite, double-cliquez sur le graphe, ou sélectionnez-le et cliquez sur **Modifier le graphe…** dans le panneau de droite.

Dans la liste des expressions, **Enter** ajoute une ligne, **Backspace** sur une ligne vide la supprime, et les touches fléchées permettent de passer d’une ligne à l’autre. **Ajouter un exemple…**, en bas, insère une expression de chaque type.

## Ce que vous pouvez saisir

| Type | Exemple |
| --- | --- |
| Fonction | `y = x^2 - 2`, ou simplement `x^2 - 2` |
| Fonction de y | `x = sin y` |
| Équation | `x^2 + y^2 = 9` |
| Région ombrée | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Courbe paramétrée | `(3cos t, 2sin t)` |
| Courbe polaire | `r = 2 + 2cos θ` |
| Point | `(2, 3)` |
| Fonction par morceaux | `y = {x < 0: -x, x^2}` |
| Domaine restreint | `y = √x {0 < x < 4}` |
| Votre propre fonction | `f(x) = e^(-x^2)`, puis `y = f(x - 1)` |
| Curseur | `a = 2` |
| Champ de vecteurs | `F(x, y) = (-y, x)` |
| Système d’équations | `x' = y` et `y' = -sin x` |
| Champ de pentes | `dy/dx = x - y` |
| Surface (en 3D) | `z = sin x cos y` |
| Valeur dans l’espace, en couleur (en 3D) | `w = x y z` |

Les champs de vecteurs, les systèmes et les champs de pentes ont leur propre section plus bas, tout comme les graphes 3D.

La multiplication n’a pas besoin de signe : `2x`, `3(x + 1)`, `ab`. Les fonctions s’écrivent avec ou sans parenthèses : `sin 2x`, `sin^2 x`, `sin^-1 x`. Vous pouvez utiliser `π` ou `pi`, `θ` ou `theta`, `e`, `√` ou `sqrt`, `|x|` pour la valeur absolue, et des indices comme `a_1`.

Fonctions : `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (base 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Pour les probabilités et les statistiques :

| Fonction | Ce que c’est |
| --- | --- |
| `erf(x)`, `erfc(x)` | La fonction d’erreur, et 1 − erf(x), précise loin dans la queue |
| `normcdf(x)`, `normcdf(x, μ, σ)` | La fonction de répartition de la loi normale ; μ = 0 et σ = 1 s’ils sont omis |
| `normpdf(x)`, `normpdf(x, μ, σ)` | La densité de la loi normale, de la même façon |
| `gamma(x)`, `lgamma(x)` | Γ(x), exacte sur les entiers (`gamma(5)` vaut 24), et log Γ(x), pour les arguments trop grands pour Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | Coefficient binomial « k parmi n », exact sur les entiers ; entre eux, il suit Γ, une courbe lisse qui passe par eux |

Ainsi, une densité Beta avec les curseurs `a` et `b` s’écrit `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, la queue d’une loi normale au-delà d’un curseur `z` s’écrit `0 <= y <= normpdf(x) {x >= z}`, et les probabilités binomiales s’écrivent `y = nCr(n, x) p^x (1-p)^(n-x)`, en passant par les points aux valeurs entières.

`beta(…)` et `gamma(…)` ne sont des fonctions qu’écrites en toutes lettres et suivies de parenthèses. Les lettres grecques `β` et `γ`, ainsi que `beta` ou `gamma` sans parenthèses à la suite, restent des curseurs.

::: tip
Une puissance ne porte que sur ce qui suit immédiatement `^` : `e^2x` vaut donc e² · x. Pour un exposant plus long, utilisez des parenthèses ou des accolades : `e^(2x)` ou `e^{2x}`.
:::

## Curseurs

Toute lettre autre que `x`, `y`, `t`, `θ` ou `r` est un curseur, de même que les lettres grecques comme `α`, `λ` et `μ`. Si vous en utilisez une qui n’existe pas encore, la ligne propose **ajouter un curseur**. Une ligne de curseur comme `a = 2` affiche son intervalle en dessous. Dans ses options (l’icône des curseurs), vous pouvez régler son pas et sa vitesse, et le faire **démarrer à l’ouverture de la diapositive**.

Les curseurs s’affichent sur la diapositive, en bas à gauche, où le bouton ▶ les anime. Masquez un curseur (l’œil) pour qu’il n’apparaisse pas sur la diapositive. Désactivez **Curseurs sur la diapositive** pour tous les masquer.

Un point formé de curseurs, comme `(p, q)`, peut être déplacé pendant la présentation, et ses curseurs suivent.

## Étape par étape

Dans les options d’une ligne, **Apparaît** définit l’étape à laquelle elle est ajoutée, et **Disparaît** l’étape à laquelle elle s’en va. Le graphe se construit alors au fil de la présentation, une étape à la fois, en même temps que les autres animations de la diapositive : d’abord les données brutes, puis un ajustement par-dessus, puis les données brutes qui disparaissent. Dans l’éditeur, toutes les lignes s’affichent, quelles que soient leurs étapes.

## Champs de vecteurs et portraits de phase

Un graphe peut tracer des champs de vecteurs, des systèmes d’équations différentielles et des champs de pentes, avec les trajectoires qui les suivent.

| Type | Exemple |
| --- | --- |
| Champ de vecteurs | `F(x, y) = (-y, x)`, ou simplement `(-y, x)` s’il utilise à la fois x et y |
| Gradient | `f(x, y) = x^2 - y^2`, puis `∇f` (ou `grad f`) |
| Système | `x' = y` sur une ligne et `y' = -sin x - c y` sur une autre ; ou `dx/dt = …` ; ou `(x', y') = (y, -sin x)` sur une seule ligne |
| Système en coordonnées polaires | `r' = μr - r^3` et `θ' = 1` |
| Champ de pentes | `dy/dx = x - y`, ou `y' = x - y` sans ligne `x'` |
| Solution d’un champ de pentes | `y(0) = 1`, passant par (0, 1) |
| Trajectoire le long d’un champ ou d’un système | `(x, y)(0) = (1, 0)`, depuis (1, 0) |

Une trajectoire suit le champ ou le système placé au-dessus d’elle dans la liste, ou le premier en dessous s’il n’y en a aucun au-dessus. Son point de départ peut être formé de curseurs, comme `(x, y)(0) = (p, q)` ; elle peut alors être déplacée, comme un point formé de curseurs. Un champ peut être restreint comme une courbe : `F(x, y) = (1, 0) {x^2 + y^2 > 1}` est le champ à l’extérieur du cercle unité.

Les curseurs propres à un champ fonctionnent comme ailleurs : en faire glisser un montre comment toute la figure change, par exemple une bifurcation quand `μ` passe par 0.

### Tracer un champ

Dans les options d’un champ (l’icône des curseurs) :

- **Tracer comme** : **Lignes de courant** (des lignes régulièrement espacées le long de l’écoulement, avec des pointes de flèche), **Flèches** (sur une grille), **Traits de pente** (pour les champs de pentes), **Particules en mouvement** le long de l’écoulement pendant la présentation, ou **Rien**, pour n’afficher que ce qui l’accompagne. **Densité** règle leur espacement.
- **Couleur** : la couleur de la ligne, ou **plus pâle là où il est plus faible**. Les flèches peuvent toutes avoir la même longueur, ou être plus longues là où le champ est plus fort.
- **Fond**, pour un champ de vecteurs : son intensité, sa divergence ou son rotationnel en arrière-plan, en orange là où c’est positif et en bleu là où c’est négatif.

Un système est tracé par défaut en lignes de courant, un champ de vecteurs en flèches, et un champ de pentes en traits de pente.

### Équilibres, séparatrices et isoclines nulles

Pour un système, ou pour les zéros d’un champ de vecteurs, le graphe trouve les équilibres visibles et classe chacun d’après sa jacobienne. Chaque type a sa propre forme, si bien qu’un portrait se lit aussi en niveaux de gris : un disque plein est stable (un nœud ou un foyer), un anneau vide instable, un disque à moitié plein dans un anneau un col, un point dans un anneau un centre, et un losange vide un point dégénéré. Pointez-en un pour lire son type, à côté de sa forme, ses valeurs propres, ainsi que la trace et le déterminant de sa jacobienne. Un centre est déterminé par linéarisation, qui ne permet pas de le distinguer d’un foyer très lent.

Également dans les options :

- **Séparatrices des cols** : les courbes qui entrent dans chaque col et en sortent, tracées plus épaisses : les stables, qui entrent, en trait plein, et les instables, qui sortent, en pointillés. Une courbe qui est les deux à la fois, sortie d’un col et entrée d’un autre, est un trait plein sous des tirets.
- **Isoclines nulles** : des lignes en pointillés là où x′ = 0 et là où y′ = 0, avec une légende.
- **Plan trace–déterminant** : un petit graphique, en haut à droite, qui situe chaque équilibre parmi les cols, nœuds, foyers et centres, chacun avec sa forme. Il bouge avec les curseurs.

Chacun de ces éléments peut apparaître à sa propre étape, pour construire un portrait au fil de la présentation : le champ, puis les équilibres, puis les séparatrices.

Les formes et les séparatrices sont dessinées dans l’encre du graphe et la couleur de la ligne. Un thème peut à la place leur donner des couleurs selon la stabilité : Separatrix trace en bleu ce qui attire et en vermillon ce qui repousse, si bien qu’un col est à moitié bleu dans un anneau vermillon.

### Trajectoires pendant la présentation

Cliquez n’importe où sur le graphe pour lancer une trajectoire passant par ce point, dans les deux sens du temps (pour un champ de pentes, la solution qui y passe). **Effacer les trajectoires**, en haut à droite, les supprime, et elles disparaissent quand la diapositive est affichée à nouveau. Faire glisser déplace toujours la vue. Désactivez cette fonction avec **Un clic lance une trajectoire par ce point** dans les options du champ.

Une ligne de trajectoire peut aller vers l’avant, vers l’arrière ou dans les deux sens, et un point peut la parcourir au rythme propre du système. Les trajectoires s’arrêtent là où elles se stabilisent, quittent la vue ou reviennent à leur point de départ.

Dans un PDF, les particules sont dessinées comme des lignes de courant fixes, les points sont immobiles et les trajectoires lancées par clic sont omises.

## Graphes 3D

Passez un graphe en **3D** en haut de son éditeur, ou choisissez **Graphe 3D** sous **Graphiques** dans la barre d’outils. La même liste d’expressions trace alors des surfaces, des courbes et des points dans une boîte, que vous pouvez faire pivoter pendant la présentation.

| Type | Exemple |
| --- | --- |
| Surface | `z = sin x cos y`, ou simplement `sin x cos y` |
| Surface selon un autre axe | `x = y z`, `y = x^2 + z` |
| Coordonnées cylindriques | `z = 8 - r^2/4`, avec r et θ |
| Surface restreinte | `z = 8 - r^2/4 {r < 6}` |
| Surface implicite | `x^2 + y^2 + z^2 = 36`, `r = 4` (un cylindre) |
| Surface paramétrée | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, selon u et v |
| Courbe | `(5cos t, 5sin t, t/2)`, selon t |
| Point | `(2, 3, 4)` |
| Votre propre fonction | `f(x, y) = x y / 10`, tracée comme z = f(x, y) |

En 3D, `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` et `w` sont des variables : ils ne peuvent donc pas être des curseurs ; toutes les autres lettres le peuvent. Les intervalles de u et v d’une surface paramétrée se trouvent sous la ligne (de 0 à 2π et de 0 à π au départ), comme l’intervalle de t d’une courbe. Une surface s’arrête là où s’arrête sa restriction, exactement le long de sa limite.

Les régions ombrées, ainsi que les champs de vecteurs et les systèmes vus plus haut, sont uniquement en 2D.

Dans les options d’une surface :

- **Couleur** : la couleur de la ligne, selon la hauteur (la palette viridis, du bas de la boîte jusqu’en haut), ou selon une fonction (voir ci-dessous).
- **Lignes de maillage** : la grille tracée sur une surface, toutes les n unités (ou tous les 16es de u et de v).
- **Lignes de niveau** : là où z est un nombre rond.
- **Détail** : Fin la trace sur une grille plus serrée.

### Une quatrième dimension, en couleur

Une valeur en chaque point de l’espace, comme une température ou une densité, c’est trois dimensions de position et une de couleur.

| Type | Exemple |
| --- | --- |
| Valeur dans l’espace | `w = sin x + sin y + sin z` |
| Sous forme de fonction | `f(x, y, z) = x^2 + y^2 - z^2` |
| Restreinte | `w = x y z {x^2 + y^2 + z^2 < 64}` |

Dans ses options, **Tracer comme** :

- **Coupes** : des plans en x, y et z, colorés selon la valeur et non éclairés pour que les couleurs restent fidèles. Chacun part du milieu de la boîte. Saisissez un nombre pour en déplacer un, ou le nom d’un curseur (comme `c`) pour le déplacer avec le curseur ; animé pendant la présentation, la coupe balaie le volume. **Lignes de niveau** ajoute des lignes là où la valeur est un nombre rond.
- **Surfaces de niveau** : des surfaces translucides là où la valeur est constante, régulièrement espacées dans la plage de couleurs, de sorte que `x^2 + y^2 - z^2` montre son cône entre les deux types d’hyperboloïde. Choisissez leur nombre et leur transparence.
- **Points** : une grille de points, chacun coloré selon la valeur à cet endroit. Avec **Taille selon la valeur**, les points sont plus gros vers le haut de la plage (ou, pour bleu à orange, vers l’une ou l’autre extrémité), pour faire ressortir les zones où la valeur est grande.

Toute surface ou courbe peut aussi être colorée selon une fonction : dans ses options, choisissez **Couleur : Selon une fonction…** et saisissez-la, par exemple `x y z` sur une sphère, ou `t` le long d’une courbe. La fonction d’une surface peut utiliser x, y et z (ainsi que r et θ) ; celle d’une surface paramétrée, aussi u et v ; celle d’une courbe, t. Elle peut appeler votre propre fonction, comme `f(x, y, z)` ; masquez l’œil sur la ligne de f pour colorer selon elle sans la tracer aussi.

Les couleurs proviennent de l’une de deux palettes :

- **Viridis**, du violet foncé au jaune, pour des valeurs qui ne font que croître.
- **Bleu à orange**, gris en 0, pour des valeurs à la fois négatives et positives.

**Auto** choisit bleu à orange quand les valeurs ont les deux signes, et viridis sinon. La plage va de la plus petite valeur à la plus grande, arrondie vers l’extérieur ; fixez l’une ou l’autre extrémité pour la figer. Une barre de couleur à droite légende chaque ligne affichée en couleur ; désactivez-la avec **Barres de couleur**.

### La vue

Sous l’aperçu, réglez les intervalles x, y et z de la boîte. Faites glisser l’aperçu pour le faire pivoter, et faites défiler pour zoomer : le zoom change l’échelle des intervalles de la boîte, ce qui montre une plus ou moins grande partie d’une surface. L’orientation de l’aperçu est celle de départ sur la diapositive, et **Réinitialiser** revient à −10 à 10 sur chaque axe. La boîte est toujours dessinée comme un cube, de sorte qu’une surface la remplit quelles que soient ses unités.

Pendant la présentation, faites glisser pour faire pivoter, faites défiler ou pincez pour zoomer, et double-cliquez pour zoomer ; ⟲ revient à la vue de départ. **Rotation pendant la présentation** la fait tourner lentement jusqu’à ce que quelqu’un la fasse glisser. **Verrouiller la rotation et le zoom** la fige telle quelle.

Les graphes 3D sont dessinés avec WebGL 2, pris en charge par les navigateurs actuels. Dans un PDF, ils sont dessinés dans la vue de départ, immobiles.

## Tracer des données

Un graphe peut tracer les lignes d’un jeu de données à côté de ses courbes. Liez d’abord le jeu de données à la présentation (**Outils › Jeux de données…** ; voir [Jeux de données en direct](./live-datasets.md)), puis cliquez sur **+ Données** sous la liste des expressions. La nouvelle ligne trace les deux premières colonnes numériques du jeu de données ; choisissez le jeu de données, ainsi que les colonnes pour **x** et **y**, dans sa ligne. Dans un nouveau graphe, elle remplace l’exemple, et la vue s’ajuste aux lignes dès leur arrivée.

| Choix | Ce qu’il fait |
| --- | --- |
| **Points**, **Ligne** ou **Barres** | La façon dont chaque ligne est dessinée. Une ligne relie les lignes de données dans leur ordre. Les barres partent de 0, de x jusqu’à **Fin des barres** (la colonne `_to` d’une étape d’histogramme) ou jusqu’à mi-chemin de leurs voisines. |
| **Couleur selon** | Une colonne de catégories donne une couleur à chacune (les huit plus fréquentes ; les autres sont en gris), avec une légende ; une colonne de nombres donne une échelle de couleurs. |
| **Taille selon** | Plus la valeur est grande, plus le point est gros, en surface. |
| **Étiquette** | La colonne affichée, avec les valeurs de la ligne, quand vous la pointez. |
| **Erreurs x**, **Erreurs y** | Des barres d’erreur, ± la valeur de la colonne. |
| **Taille des points**, **Opacité**, **Apparaît** | Comme pour n’importe quelle ligne. |

Sous chaque ligne de données, le graphe indique combien de lignes elle compte, ou pourquoi elle n’en a aucune. Il trace jusqu’à 200 000 lignes d’un jeu de données. Les lignes sont celles de la présentation : une version que la présentation fige, avec les étapes du jeu de données appliquées. Les **Étapes** d’un jeu de données servent à filtrer les lignes ou à les regrouper en classes pour un histogramme.

Pour un graphe d’exoplanètes, utilisez le jeu de données de [Jeux de données en direct](./live-datasets.md) : `pl_orbper` en abscisse, `pl_bmasse` en ordonnée, les deux échelles en **Log**, coloré selon `discoverymethod` et étiqueté par `pl_name`. Ajoutez ensuite une courbe comme `y = 0.5 x^(2/3)` par-dessus les points.

Les graphes affichent leurs données partout où va la présentation : l’éditeur, Présenter, les liens de partage, les sessions en direct, les fichiers HTML et PDF exportés, et les présentations publiées sur GitHub ou Zenodo. La présentation embarque les colonnes que ses graphes tracent : elle fonctionne donc hors ligne et n’attend jamais une source (voir [Jeux de données en direct](./live-datasets.md#data-in-presented-decks)).

## Importer une figure matplotlib

Une figure enregistrée depuis matplotlib peut être intégrée à une diapositive, avec ses calques qui apparaissent et disparaissent étape par étape : **Insérer › Graphiques › Tracé depuis un SVG/PDF…** (ou **Fichier › Importer › Tracé depuis une figure PDF ou SVG…**). Vous pouvez aussi déposer le PDF ou le SVG sur la diapositive : il y entre en entier, comme une seule image, et **Modifier les calques de la figure…**, dans son menu contextuel, le découpe en calques, empilés à son emplacement. (Un SVG qui n’est pas une figure matplotlib est inséré comme image, et un PDF qui n’en est pas une propose ses pages.) Parallax lit la figure dans votre navigateur et affiche à côté ce qu’il y a trouvé : les axes, avec leurs échelles (linéaire ou log), leurs intervalles et leurs étiquettes, et chaque calque, nommé d’après la légende. Chaque calque peut être renommé, omis, et recevoir l’étape à laquelle il apparaît et celle à laquelle il disparaît ; **Un par étape** les fait entrer dans l’ordre de la légende. Choisissez ensuite ce que vous voulez en faire :

- **Garder la figure telle quelle** : la figure reste exactement telle que matplotlib l’a dessinée. Elle est découpée, dans l’ordre où matplotlib l’a dessinée, en images empilées dans un même groupe : un SVG en images SVG, un PDF en images PNG. Chaque calque est masqué jusqu’à son étape, puis de nouveau à partir de l’étape où il disparaît, au moyen d’un état ordinaire et d’étapes d’état. Là où matplotlib a dessiné un calque en partie par-dessus un autre (une ligne entre les barres d’erreur d’une série et ses marqueurs, par exemple) ou la légende par-dessus les données, les images de ce calque gardent leur place dans la pile : avec tous les calques affichés, la diapositive correspond donc à la figure. L’entrée de légende de chaque calque apparaît et disparaît avec lui, et le cadre de la légende s’affiche de l’étape où apparaît sa première entrée jusqu’à ce que la dernière disparaisse. Un calque omis est retiré de la figure, entrée de légende comprise (le cadre garde sa taille). **Arrière-plan transparent** supprime le blanc derrière la figure et derrière ses axes, comme le fait `savefig(transparent=True)`, ainsi qu’à l’intérieur du cadre de la légende, pour laisser apparaître la diapositive (le cadre garde son contour). **Axes et texte : Sombre** adapte la figure à une diapositive sombre : le texte, les bordures et les graduations noirs deviennent blancs, et tous les autres gris s’inversent aussi (un fond blanc devient noir, le contour gris clair de la légende gris foncé), tandis que les calques gardent leurs couleurs. Cliquez sur la couleur d’un calque pour le dessiner dans une autre : sa ligne ou ses marqueurs, ses barres d’erreur et son entrée de légende changent, pas son étiquette, et ↺ rétablit sa couleur d’origine. (Seule la couleur principale du calque change : les contours ou barres d’erreur que matplotlib a dessinés dans une couleur propre la conservent.) Une entrée de légende commune à toute la figure prend la nouvelle couleur dès que tous les calques qu’elle désigne l’ont. Sous **Titres et étiquettes**, modifiez le texte du titre d’un panneau, de ses étiquettes d’axes ou du titre de la figure (`fig.suptitle`) : ils sont redessinés à la manière de matplotlib, dans ses polices DejaVu, à la même taille et au même angle, et centrés (ou alignés à une extrémité) là où se trouvait l’ancien texte. Une formule dans une étiquette (`$…$`) est dessinée en texte simple une fois modifiée : saisissez donc directement les symboles comme μ. L’aperçu montre la figure telle qu’elle apparaîtra. Le fichier est enregistré avec les images : pour renommer les calques, changer leurs étapes ou leurs couleurs, en rétablir un, modifier les titres et étiquettes, ou changer l’arrière-plan ou le type de diapositive visé, faites un clic droit sur la figure et choisissez **Modifier les calques de la figure…**.
- **Faire un graphe de ses données** (un PDF ou un SVG) : les données des calques vont dans un jeu de données (« données de *figure* ») lié à la présentation, tracé par un graphe Parallax aux couleurs de la figure (ou à celles que vous avez choisies), que l’on peut pointer, restyler et modifier comme n’importe quel graphe. Les marqueurs, barres et barres d’erreur sont repris exactement ; les lignes passent par les points avec lesquels le fichier les dessine (matplotlib omet les points qui ne changent pas l’image ; enregistrez avec `plt.rcParams['path.simplify'] = False` pour tous les conserver).

Pour annoter une figure gardée telle quelle, utilisez **Annotations** dans le même éditeur : **+ Flèche** puis cliquez sur un point pour placer un texte avec une flèche vers lui, **+ Anneau** pour entourer un point, ou **+ Cadre** puis faites glisser sur une portion des données. Un clic s’aimante au point de données le plus proche, et le texte d’une flèche commence par sa valeur. Saisissez le texte, choisissez les étapes où il apparaît et disparaît (après les calques, au départ), et faites-le glisser sur la figure pour le déplacer. Chaque annotation est rattachée à sa place dans les données, dans son panneau, y compris sur des axes log. Sur la diapositive, il s’agit de texte, de flèches et de formes ordinaires dans le groupe de la figure, que l’on peut donc restyler comme les autres ; à la réouverture, l’éditeur conserve cet aspect et l’emplacement où le texte a été déplacé, en redessinant la flèche pour qu’elle parte de lui.

Une figure à plusieurs panneaux (`plt.subplots`, un encart) gardée telle quelle liste chaque panneau avec ses calques en dessous. Un panneau apparaît et disparaît en entier (ses axes, ses étiquettes et son titre), et ses calques ne s’affichent que pendant qu’il est visible ; **Un par étape** fait entrer le premier panneau avec la diapositive, puis ses calques, puis le panneau suivant et ses calques. Les panneaux sont nommés d’après leur titre, ou d’après leur position (en haut à gauche, encart). Les calques sont nommés d’après la légende de leur panneau, ou sinon d’après une légende commune à toute la figure (`fig.legend`), dont les entrées apparaissent et disparaissent aussi : chacune à partir de l’étape où apparaît le premier calque qu’elle désigne (dans n’importe quel panneau) jusqu’à ce que le dernier disparaisse, et son cadre tant qu’une entrée est affichée. Le titre de la figure elle-même reste tel qu’il est dessiné.

Un graphe de ses données comporte un seul jeu d’axes, avec des graduations numérotées. Pour une figure à plusieurs panneaux, choisissez lequel sous **Faire un graphe de** : n’importe quel panneau dont les nombres sont lisibles (des axes partagés en privent certains panneaux), en commençant par le plus grand ; le jeu de données est nommé d’après la figure et le panneau. Un PNG ou un JPEG ne contient aucune donnée à lire. Les zones remplies comme `fill_between` et les images comme celles d’`imshow` sont omises, et la boîte de dialogue l’indique.

## Mise en forme

- **Couleur** : cliquez sur la pastille à côté d’une ligne.
- **Ligne** : pleine, en tirets ou en pointillés, et son épaisseur (dans les options de la ligne). Une inégalité stricte (`<`, `>`) a toujours un bord en pointillés.
- **Remplissage** (pour une région ombrée, dans ses options) : uni, ou hachuré, avec des lignes diagonales de la couleur de la ligne sur une teinte plus claire. Une queue ou une région hachurée se distingue toujours d’une région unie quand la diapositive est imprimée en niveaux de gris.
- **Points** : une étiquette, ou leurs coordonnées.
- **Couleurs pour une diapositive claire ou sombre** : adapte la grille, les axes et les nombres à la diapositive.
- **Arrière-plan** : transparent par défaut, pour que la diapositive apparaisse derrière le graphe.

## La vue

Réglez l’intervalle de **x** sous l’aperçu, ou faites glisser l’aperçu pour vous déplacer et faites défiler pour zoomer. Ce que montre l’aperçu est ce que la diapositive affiche au départ. Avec **Échelles égales**, une unité a la même longueur sur les deux axes et la hauteur suit la largeur. **Réinitialiser** revient à −10 ≤ x ≤ 10. **Ajuster aux données** affiche toutes les lignes des lignes de données du graphe.

Sous **Échelles**, chaque axe peut être **Linéaire** ou **Log**. Un axe log espace régulièrement les puissances de dix : il n’affiche donc que des valeurs positives, et ses nombres tombent sur 1, 10, 100, etc. (avec 2 à 9 entre eux quand vous zoomez). Les courbes suivent l’échelle : `y = x^2` est une droite sur deux axes log.

Vous pouvez aussi afficher ou masquer la grille, les axes, les nombres et les curseurs, et donner un nom aux axes.

## Présenter

- Faites glisser pour vous déplacer, faites défiler ou pincez pour zoomer, et double-cliquez pour zoomer.
- Survolez une courbe pour lire sa valeur, ou un point de données pour lire sa ligne.
- Le bouton ⟲ revient à la vue de départ.

Activez **Verrouiller le déplacement et le zoom** pour figer la vue. Les curseurs et les points déplaçables fonctionnent toujours.

Dans un PDF, les graphes sont dessinés dans leur état final : toutes les étapes affichées, les curseurs à leurs valeurs enregistrées.
