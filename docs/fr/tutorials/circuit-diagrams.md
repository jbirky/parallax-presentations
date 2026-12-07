---
source: d48db9ab567b
---

# Schémas de circuits

Dessinez des schémas électriques à partir de composants placés sur une grille, montrez le courant qui les traverse et ce qu’indiquent leurs appareils de mesure, construisez-les étape par étape pendant la présentation, et copiez le même circuit dans un article sous forme de code CircuiTikZ.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Circuit**.
2. L’éditeur s’ouvre avec une pile, un interrupteur, une résistance et une lampe déjà dessinés. Modifiez-le, choisissez un autre circuit dans **Partir de…**, ou choisissez **Vierge**.
3. Cliquez sur **Insérer**.

Pour le modifier plus tard, double-cliquez sur le circuit, ou sélectionnez-le et cliquez sur **Modifier le circuit…** dans le panneau de droite.

## Dessiner

La colonne de gauche contient les composants. Choisissez-en un (ou appuyez sur sa touche) et faites-le glisser entre deux points du canevas :

| Composant | Touche | Valeur |
|---|---|---|
| Fil | `W` | |
| Résistance | `R` | ohms |
| Condensateur | `C` | farads |
| Bobine | `L` | henrys |
| Pile | `B` | volts |
| Source continue | `E` | volts |
| Source alternative | | volts |
| Source de courant | `I` | ampères |
| Interrupteur | `S` | |
| Diode | `D` | |
| Lampe | `X` | ohms |
| Ampèremètre | `A` | |
| Voltmètre | `M` | |
| Masse | `G` | |

- Les points s’alignent sur une grille d’un demi-centimètre. Maintenez `Alt` pour dessiner hors de la grille.
- Un fil tracé en biais fait un angle droit, d’abord à l’horizontale s’il est plus large que haut. Maintenez `Shift` pour un fil droit en biais, comme dans un pont.
- Cliquer sur un fil avec un composant choisi transforme ce fil en ce composant. Vous pouvez donc dessiner d’abord le circuit comme une boucle de fils, puis y placer ses composants.
- Cliquer sur un point vide place un composant de 2 cm de long.
- Un glissement qui commence ou se termine au milieu d’un fil coupe le fil à cet endroit et crée une jonction.
- Avec **Masse**, cliquez sur un sommet ou un fil pour le relier à la masse à cet endroit. Toutes les masses sont un même point.

Avec **Sélection** (`V`) :

- Faites glisser un sommet ou un composant pour le déplacer. Déposez un sommet sur un autre pour les relier.
- `Delete` supprime la sélection. Un sommet auquel plus rien n’est relié disparaît aussi.
- `Ctrl+Z` et `Ctrl+Shift+Z` annulent et rétablissent.

## Composants et sommets

Sélectionnez un composant pour changer sa nature, l’inverser, changer le côté de son étiquette et de sa valeur, lui donner une étiquette, une valeur, une flèche de courant ou des repères de tension, ou choisir l’étape à laquelle il apparaît.

- Une pile ou une source va de sa borne négative à sa borne positive, et une diode de l’anode à la cathode. **Inverser** la retourne.
- Les valeurs acceptent les préfixes SI : `4.7k`, `100n`, `2.2µ` (ou `2.2u`). Elles s’affichent avec leur unité, par exemple 4,7 kΩ.
- Un interrupteur peut être fermé au départ, et s’ouvrir ou se fermer à une étape.

Sélectionnez un sommet pour lui donner un repère (un point, ou un cercle vide pour une borne), le relier à la masse dans n’importe quelle direction ou lui donner une étiquette. **Auto** place un point là où trois connexions ou plus se rejoignent.

## Courant et mesures

Parallax résout le circuit pendant que vous le dessinez : la tension en chaque point et le courant dans chaque composant, une fois tout stabilisé (son régime continu établi).

- Des points circulent le long des fils et des composants dans le sens conventionnel du courant, plus vite là où il est plus fort.
- Une lampe brille selon la puissance qu’elle consomme.
- Les ampèremètres et voltmètres affichent leur mesure.
- Sélectionner un composant affiche le courant qui le traverse et la tension à ses bornes. Sélectionner un sommet affiche sa tension.

Désactivez-les avec **Afficher le courant** et **Afficher les mesures** dans le panneau Circuit de l’éditeur ou dans le panneau de droite. Les condensateurs comptent comme des circuits ouverts et les bobines comme des fils, comme une fois le régime établi, et les sources alternatives comptent comme 0 V. Une diode conduit avec une chute de 0,7 V, ou pas du tout.

Le panneau Circuit signale les extrémités libres (une extrémité de fil reliée à rien) et les sources court-circuitées par un fil, un interrupteur fermé ou un ampèremètre.

## Construire le circuit en présentant

Chaque composant a l’étape à laquelle il apparaît, et un interrupteur peut basculer à une étape. À chaque étape, Parallax résout uniquement ce qui a été dessiné jusque-là, avec chaque interrupteur dans son état à ce moment. Une diapositive peut ainsi montrer le courant d’un circuit augmenter à mesure que des branches s’ajoutent, ou démarrer quand un interrupteur se ferme.

- Chaque étape peut avoir une légende, affichée sous le circuit à partir de cette étape jusqu’à la légende suivante.
- **Première étape à l’étape de la diapositive** aligne les étapes du circuit sur les autres fragments de la diapositive.
- **Estomper les étapes précédentes** atténue ce qui est déjà dessiné. Cette option est désactivée par défaut, car le courant traverse aussi ce qui précède.
- **Aperçu de la construction** dans l’éditeur parcourt le circuit étape par étape, comme le fera la diapositive.

Le canevas montre le circuit dans son état final, avec les points immobiles ; ils bougent pendant la présentation. Un PDF imprimé comporte une page par étape, avec les mesures de cette étape.

## CircuiTikZ

**Copier le CircuiTikZ** (dans l’éditeur et dans le panneau de droite) copie le circuit sous forme de code CircuiTikZ, chaque composant étant un chemin entre ses deux points :

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

Les sources sont écrites de leur borne négative vers leur borne positive. Le sens dans lequel CircuiTikZ dessine la polarité d’une source a changé d’une version à l’autre : vérifiez la vôtre (son option `voltage dir`) si une source apparaît inversée.

L’export PowerPoint dessine le circuit sous forme d’image, dans son état final, avec ses étiquettes en texte brut plutôt qu’en KaTeX.
