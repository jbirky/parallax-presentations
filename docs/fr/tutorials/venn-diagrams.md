---
source: 0e24c3522496
---

# Diagrammes de Venn

Saisissez une expression ensembliste, comme `A \cap (B \cup C)`, et les régions qu’elle désigne sont ombrées. Ou cliquez sur des régions, et l’expression s’écrit pour vous sous sa forme la plus simple. Construisez l’ombrage une opération à la fois pendant votre présentation, vérifiez une identité comme les lois de De Morgan avec les deux membres dessinés côte à côte, remplissez les effectifs d’un énoncé et copiez le diagramme dans un article au format TikZ.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Diagramme de Venn**.
2. L’éditeur s’ouvre avec *A* ∩ (*B* ∪ *C*), construit en quatre étapes. Remplacez-le, choisissez un autre diagramme dans **Partir de…** ou choisissez **Vierge**.
3. Cliquez sur **Insérer**.

Pour le modifier ensuite, double-cliquez sur le diagramme, ou sélectionnez-le et cliquez sur **Modifier le diagramme de Venn…** dans le panneau de droite.

## Écrire des expressions

Saisissez dans le champ **Ombrer** en haut. Le TeX d’un article, les symboles du pavé à gauche et les caractères ordinaires du clavier fonctionnent tous :

| Opération | Rendu | Saisissez au choix |
|---|---|---|
| Union | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Intersection | *A* ∩ *B* | `\cap` `∩` `&` `and`, ou `AB` côte à côte |
| Différence | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Différence symétrique | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Complémentaire | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Univers | *U*, Ω, *S*, ξ | l’étiquette de l’univers, `U`, `\Omega`, `\xi` ou `\mathcal{E}` |
| Ensemble vide | ∅ | `\varnothing` `\emptyset` `∅` |

Le complémentaire est lu en premier, puis l’intersection, puis l’union, la différence et la différence symétrique de gauche à droite. Quand cet ordre a tranché, la ligne sous le champ indique, avec des parenthèses, comment l’expression a été lue : `A \cup B \setminus C` est lu comme (*A* ∪ *B*) ∖ *C*.

Si l’expression ne peut pas être lue, la ligne sous le champ indique pourquoi et montre où. Le diagramme garde son dernier ombrage jusqu’à ce que l’expression soit de nouveau lisible.

Dans les expressions, chaque ensemble est désigné par une seule lettre. Son étiquette sur le diagramme peut être n’importe quoi, comme `\text{French}`, dans l’onglet **Style**.

## Ensembles et dispositions

La colonne de gauche définit le nombre d’ensembles, de un à quatre, et leur disposition. Deux ensembles peuvent se chevaucher, être l’un dans l’autre ou séparés, et trois peuvent se chevaucher, être alignés ou imbriqués. Quatre ensembles sont dessinés en ellipses, car quatre cercles ne peuvent pas former les 16 régions.

Faites glisser le contour d’un ensemble pour le déplacer, et maintenez `Shift` pour le redimensionner. Une région pour laquelle la disposition n’a pas de place n’est pas dessinée, et le panneau le signale si l’expression l’ombre.

## Cliquer sur les régions

Cliquez sur une région pour l’ombrer ou l’effacer. L’expression est réécrite sous la forme la plus simple qui désigne ce qui est ombré, dans la syntaxe que vous aviez utilisée. **Annuler** rétablit ce que vous aviez écrit.

L’onglet **Régions** liste chaque région par numéro (I à VIII pour trois ensembles, dans l’ordre habituel des manuels), par nom, comme *A* ∩ *B*′ ∩ *C*′, et en toutes lettres, comme *A seulement*. Cliquez sur une ligne pour l’ombrer. **Étiqueter les régions** écrit les numéros ou les noms sur le diagramme.

## Construire pas à pas

Dans l’onglet **Étapes**, **Construire pas à pas** crée des étapes à partir de l’expression. Pour chaque opération, de l’intérieur vers l’extérieur, une étape hachure ses deux termes dans des directions différentes, et la suivante remplit le résultat. Chaque étape reçoit une légende expliquant ce que signifie l’opération. **Une étape par membre** saute les opérations.

Les étapes sont des calques modifiables. Chaque calque est une expression avec un style (plein, hachures dans quatre directions, points ou contour), une couleur, l’étape à laquelle il apparaît et l’étape après laquelle il vient. **Ajouter un calque** en ajoute un à la fin, par exemple pour entourer une région à la fin de la construction. Les légendes peuvent utiliser `$…$` pour les maths.

## Comparer deux membres

Une expression avec `=`, `\neq`, `\subseteq` ou `\supseteq` dessine les deux membres côte à côte, avec la relation entre eux et un verdict en dessous : si elle est vraie et, sinon, quelles régions font la différence. Cliquez sur une région de l’un ou l’autre diagramme pour modifier ce membre.

Une disposition qui omet une région la compte comme vide : avec *A* dessiné à l’intérieur de *B*, *A* ∩ *B* = *A* est vraie, et le panneau précise qu’elle l’est du fait de la disposition.

## Nombres dans les régions

Dans l’onglet **Nombres**, choisissez ce qui figure dans les régions :

- **Effectifs** : écrivez des données, une par ligne, comme `|U| = 40`, `|F \cap S| = 7` ou `n(F) = 22`. L’effectif de chaque région en est déduit. Les régions que les données ne déterminent pas affichent un point d’interrogation. Le total de l’ensemble ombré peut tout de même être déterminé : à partir de `|F| = 22`, `|S| = 18` et `|F \cap S| = 7`, on obtient |*F* ∪ *S*| = 33 sans |*U*|.
- **Probabilités** : de même, avec des données comme `P(A) = 0.3`, `P(A \cap B) = 1/10` ou `P(A | B) = 0.5`, et des régions dont la somme vaut 1.
- **Éléments** : listez les éléments de chaque ensemble, séparés par des virgules (les intervalles comme `1..12` fonctionnent), et chaque élément est écrit dans sa région.

Le panneau signale toute donnée illisible ou contredisant celles du dessus, ainsi que tout effectif négatif ou non entier.

**Révéler** affiche les nombres tous à la fois ou de l’intérieur vers l’extérieur, une étape par anneau : d’abord le centre, puis les régions communes à deux ensembles, puis à un seul, puis l’extérieur, ce qui est l’ordre dans lequel on résout ces problèmes.

## Présenter

Chaque calque, nombre et légende apparaît à son étape, en fondu. **Atténuer les étapes précédentes** estompe ce qui précède. **Aperçu de la construction** la déroule dans l’éditeur. **Première étape à l’étape de la diapositive** permet aux étapes du diagramme de commencer plus tard dans la diapositive.

Le canevas affiche la dernière étape. Un PDF comporte une page par étape. L’export PowerPoint inclut le diagramme sous forme d’image, avec ses hachures dessinées en traits.

## TikZ

**Copier le TikZ** (dans l’éditeur ou le panneau de droite) copie le diagramme en TikZ simple. Chaque ensemble est une macro de chemin, comme `\setA`, et chaque partie ombrée est un scope de `\clip`. L’extérieur d’un ensemble est l’univers et l’ensemble découpés ensemble avec la règle pair-impair. Les hachures nécessitent `\usetikzlibrary{patterns}`. Cochez **Étapes Beamer** dans l’éditeur pour envelopper chaque étape dans `\only<…>` pour Beamer. **Copier l’expression** copie l’expression en TeX.
