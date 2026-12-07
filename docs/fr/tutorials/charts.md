---
source: b7dcd62db6c5
---

# Graphiques en barres, en courbes, en cascade et en secteurs

Représentez quelques chiffres sans quitter la diapositive : saisissez un petit tableau, ou collez les cellules d’un tableur, et Parallax le dessine sous forme de barres, de courbes, de cascade ou de secteurs. Chaque type a son propre outil sous **Graphiques** dans la barre d’outils, et tous prennent le même genre de tableau. Pendant la présentation, un graphique peut se construire catégorie par catégorie, point par point, secteur par secteur ou série par série.

Pour des valeurs le long d’un axe des x (mesures, lignes d’un jeu de données, fonction), utilisez plutôt une [courbe](./graphs.md).

## Graphiques en barres

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Graphique en barres**.
2. L’éditeur s’ouvre avec un exemple : les heures de télescope par instrument sur quatre semestres. Modifiez le tableau à gauche, ou choisissez-en un autre dans **Partir de…** : des colonnes groupées issues d’une enquête, les réponses à une enquête en barres à 100 %, ou une seule série en colonnes.
3. Cliquez sur **Insérer**.

Le graphique se redessine pendant la saisie. Si le tableau ne peut pas être lu, l’encadré en dessous indique pourquoi. Pour le modifier plus tard, double-cliquez sur le graphique, ou sélectionnez-le et cliquez sur **Modifier le graphique en barres…** dans le panneau de droite.

### Le tableau

La première ligne est l’en-tête : un nom pour les catégories, puis un nom pour chaque série. Chaque ligne suivante est une catégorie : son nom, puis ses valeurs.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Séparez les cellules par des virgules ou par des tabulations (les cellules copiées depuis un tableur arrivent avec des tabulations). Mettez entre guillemets un nom qui contient une virgule.
- Les nombres peuvent s’écrire comme d’habitude : `$1,200`, `45%`, `−3`. Une cellule vide vaut 0.
- Une colonne appelée **Note**, ou toute colonne de mots, devient une ligne de texte sous le total de chaque catégorie, dans la couleur d’accent.

Les lignes au-dessus de l’en-tête règlent le reste :

| Ligne | Effet |
| --- | --- |
| `title Text` | Un titre au-dessus du graphique. |
| `format $0.00` | L’affichage des nombres : ce qui précède le nombre, le nombre de décimales, ce qui le suit (`0%`, `0.0 kg`, `$#,##0` avec séparateur de milliers). Sans cette ligne, les valeurs s’affichent avec autant de décimales que dans le tableau, jusqu’à deux. |
| `colors #2B5CFF, #EE2B2B` | Les couleurs des séries, dans l’ordre. Les autres viennent de la palette du graphique. |
| `max 1` | La valeur minimale où s’arrête l’axe des valeurs, pour que plusieurs graphiques partagent la même échelle. |

### Son apparence

Dans le panneau de droite :

- **Couleurs** : pour une diapositive sombre ou claire.
- **Barres** : **Horizontales** (une ligne chacune, noms à gauche, comme dans l’exemple ci-dessus) ou **Verticales** (colonnes). Avec plusieurs séries, **Empilées** les met bout à bout, **Côte à côte** donne à chacune sa propre barre, et **100 %** donne à toutes les barres la même longueur, leurs parties étant affichées comme des parts de celle-ci (chaque part étant écrite dans sa partie quand elle y tient).
- **Totaux aux extrémités, avec les notes** : le total de chaque pile et sa note (en côte à côte : la valeur de chaque barre).
- **Une légende des séries**, en haut.

Les valeurs négatives partent de zéro dans l’autre sens.

## Graphiques en courbes

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Graphique en courbes**.
2. L’éditeur s’ouvre avec le nombre d’articles par an dans trois domaines, chaque courbe étant étiquetée à son extrémité. **Partir de…** propose aussi une seule courbe ombrée avec une valeur à chaque point.
3. Cliquez sur **Insérer**.

Le tableau est celui d’un graphique en barres : les catégories (années, mois, conditions) dans la première colonne, et une colonne par courbe. Les catégories sont espacées régulièrement, dans l’ordre du tableau. Laissez une cellule vide pour créer une interruption dans la courbe. L’axe des valeurs commence à zéro, sauf si toutes les valeurs sont nettement au-dessus.

Dans le panneau de droite, **Courbes** affiche la dernière valeur de chaque courbe à son extrémité (avec le nom de la courbe, s’il y en a plusieurs), la valeur de chaque point, ou rien. **Ombrer sous les courbes** remplit la zone sous chacune. **Une légende des courbes** place plutôt leurs noms en haut.

## Graphiques en cascade

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Graphique en cascade**.
2. L’éditeur s’ouvre avec les dépenses de la première année d’une subvention. **Partir de…** propose aussi un décompte d’une année à l’autre, en barres horizontales.
3. Cliquez sur **Insérer**.

La première ligne est le point de départ, dessiné comme un total à partir de zéro. Chaque ligne suivante est une variation : une valeur positive monte, une valeur négative descend, chaque barre commençant là où la précédente s’est arrêtée, reliées par une ligne en pointillés. Écrivez `=` comme valeur d’une ligne pour un total intermédiaire.

```
title A grant's first year
format $#,##0
Item, Amount
Award, 500000
Salaries, -310000
Equipment, -60000
Travel, -25000
Left, =
```

Les hausses sont en vert, les baisses en rouge et les totaux en bleu ; une ligne `colors` les définit dans cet ordre. Dans le panneau de droite, choisissez des barres **Verticales** (colonnes, par défaut) ou **Horizontales**, la variation ou le total de chaque barre écrit à côté (avec les notes), et une légende des couleurs.

## Graphiques en secteurs

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Graphique en secteurs**.
2. L’éditeur s’ouvre avec le budget d’une subvention. Modifiez le tableau, ou choisissez **Anneau, avec un total** dans **Partir de…**.
3. Cliquez sur **Insérer**.

Le tableau est le même que pour un graphique en barres, une ligne par secteur :

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

Le graphique utilise la première colonne de nombres ; les valeurs nulles ou négatives sont ignorées. Les secteurs commencent en haut et tournent dans le sens des aiguilles d’une montre, dans l’ordre du tableau.

Dans le panneau de droite, **Secteurs** affiche le pourcentage ou la valeur de chaque secteur à l’intérieur (quand il est assez large), ou rien. **Un anneau** évide le centre et y écrit le total. **Une légende** liste les secteurs à côté du graphique, avec la valeur et la part de chacun.

## Étapes

Sous **Étapes**, choisissez comment le graphique se construit pendant la présentation :

- **Par catégorie** (graphique en barres) : les barres de chaque catégorie apparaissent à chaque clic, avec leur total.
- **Par série** (graphique en barres à plusieurs séries) : les barres de chaque série apparaissent à chaque clic, avec leur entrée dans la légende. Les totaux arrivent avec la dernière.
- **Point par point** (graphique en courbes) : les courbes se prolongent jusqu’à la catégorie suivante à chaque clic. **Par courbe** trace une courbe entière à chaque clic.
- **Par barre** (graphique en cascade) : chaque barre apparaît à chaque clic, avec son étiquette.
- **Par secteur** (graphique en secteurs) : chaque secteur s’ouvre à chaque clic, avec sa ligne dans la légende.

**Estomper les étapes précédentes** atténue ce qui précède. **Aperçu de l’animation**, en haut, parcourt les étapes comme le fera la diapositive présentée. Sélectionnez le graphique pour définir, dans le panneau de droite, à quelle étape de la diapositive arrive sa première étape.

## Copie

**Copier** dans l’éditeur fournit le tableau au format CSV, pour un tableur, ou le graphique sous forme d’image SVG. Dans un PDF ou un fichier PowerPoint, le graphique est une image, telle qu’elle apparaît à l’étape de chaque page.
