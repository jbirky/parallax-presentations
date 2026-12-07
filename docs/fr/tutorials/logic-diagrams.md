---
source: 14b752270ddd
---

# Schémas logiques

Dessinez des circuits logiques avec des portes, des entrées, des sorties, des horloges et des bascules : la diapositive affiche chaque signal tel qu’il est. Basculez une entrée ou faites battre l’horloge à une étape, regardez le changement se propager à travers les portes, et gardez la table de vérité à côté du schéma, avec la ligne en cours en surbrillance. Le même schéma se copie dans un article en CircuiTikZ, et sa table de vérité en tabular LaTeX.

## Créer un schéma

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Portes logiques**.
2. L’éditeur s’ouvre avec un demi-additionneur. Modifiez-le, choisissez un autre schéma dans **Partir de…**, ou choisissez **Vierge**.
3. Cliquez sur **Insérer**.

Pour le modifier plus tard, double-cliquez sur le schéma, ou sélectionnez-le et cliquez sur **Modifier le schéma logique…** dans le panneau de droite.

## Placer et câbler

La colonne de gauche contient les éléments. Choisissez-en un (ou appuyez sur sa touche) et cliquez pour le placer :

| Élément | Touche | Sortie |
|---|---|---|
| Entrée | `I` | sa valeur |
| Sortie | `O` | s’allume à 1 |
| Horloge | `K` | bat à chaque étape |
| AND | `A` | 1 si toutes ses entrées valent 1 |
| OR | `R` | 1 si l’une vaut 1 |
| NOT | `N` | l’inverse |
| NAND, NOR | | l’inverse de AND, OR |
| XOR | `X` | 1 si un nombre impair vaut 1 |
| XNOR | | 1 si un nombre pair vaut 1 |
| Tampon | | la même valeur |
| Bascule D | `F` | D, prise au front montant de son horloge |

- AND, OR, NAND, NOR, XOR et XNOR acceptent de deux à quatre entrées. Changez leur nombre dans le panneau de droite.
- Avec **Fil** (`W`), faites glisser d’une broche à une autre. Les fils vont en horizontal, puis en vertical, puis de nouveau en horizontal. Un glissement qui commence ou se termine sur un fil y crée une jonction, avec son point.
- Avec **Sélection** (`V`), faites glisser un élément ou une jonction pour le déplacer : ses fils suivent. Sélectionnez un fil et faites glisser sa poignée ronde pour déplacer son segment vertical.
- Cliquez sur la case d’une entrée pour la mettre à 0 ou à 1 : le schéma suit aussitôt.
- `Delete` supprime la sélection. `Ctrl+Z` et `Ctrl+Shift+Z` annulent et rétablissent.

## Signaux

Chaque fil affiche son signal : vert pour 1, gris pour 0, et orange en pointillés quand il est inconnu, par exemple pour une entrée reliée à rien ou une bascule pas encore initialisée. Les sorties s’allument à 1 et les entrées affichent leur valeur. Désactivez les couleurs avec **Colorer les fils selon le signal**.

- Une porte tranche d’elle-même quand une seule entrée suffit à décider : un 0 sur une AND donne 0, même si son autre entrée est inconnue.
- Les verrous et les bascules gardent leur état d’une étape à la suivante. Une bascule D prend D au front montant de son horloge.
- Le panneau Schéma signale les entrées reliées à rien, un fil piloté par deux sorties en désaccord, et une boucle qui ne se stabilise jamais (un anneau impair d’inverseurs), qu’il affiche comme inconnue.

## Tables de vérité

Un schéma sans bascule, sans horloge ni rétroaction, et avec six entrées au plus, a une table de vérité, calculée en essayant toutes les combinaisons d’entrées. Elle se trouve dans le panneau Schéma, avec en surbrillance la ligne qui correspond à l’état actuel des entrées. Cochez **L’afficher sur la diapositive** pour la dessiner à côté du schéma : sa ligne en surbrillance suit les entrées quand elles basculent. **Copier en LaTeX** la copie sous forme de tabular.

Les colonnes de la table reprennent les entrées de haut en bas du schéma, puis les sorties dans le même ordre.

## Construction progressive en présentation

- Une entrée commence à 0 ou à 1 et bascule aux étapes que vous indiquez, par exemple `1, 3`.
- Une horloge est haute à sa première étape, basse à la suivante, et ainsi de suite jusqu’à son arrêt.
- Les éléments et les fils peuvent apparaître à une étape donnée, et chaque étape peut avoir une légende.
- Quand une entrée bascule, la nouvelle valeur de chaque fil apparaît après celles qui la précèdent dans la logique : le changement se propage à travers les portes.
- **Première étape à l’étape de diapositive** aligne les étapes du schéma sur les autres fragments de la diapositive.
- **Aperçu de la progression** dans l’éditeur parcourt le schéma étape par étape, comme le fera la diapositive.

Le canevas montre le schéma tel qu’il est au début de la diapositive, avec tous ses éléments dessinés. Un PDF imprimé comporte une page par étape, avec les signaux de cette étape.

## CircuiTikZ

**Copier en CircuiTikZ** copie le schéma en plaçant chaque porte comme un port logique CircuiTikZ à sa position, et chaque fil tracé entre leurs ancres :

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

CircuiTikZ dessine ses ports à sa propre taille : l’espacement peut donc différer un peu de celui de la diapositive. Vérifiez les broches d’une bascule D avec votre version de CircuiTikZ : l’export utilise la broche 1 pour D, la broche 3 pour l’horloge, la broche 6 pour Q et la broche 4 pour Q̄.

L’export PowerPoint dessine le schéma sous forme d’image, tel qu’il est au début de la diapositive, avec ses étiquettes en texte brut.
