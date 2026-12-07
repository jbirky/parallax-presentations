---
source: b8f9eacce0b4
---

# Diagrammes des forces

Dessinez un corps et les forces qui s’exercent sur lui : un bloc sur un sol ou un plan incliné, un panneau suspendu à deux cordes, une balle qui tombe dans l’air. Laissez les forces que vous ne connaissez pas comme inconnues : le diagramme les calcule à partir de la deuxième loi de Newton, et les flèches ont donc la bonne longueur. Construisez le diagramme force par force pendant votre présentation, et copiez-le dans un article au format TikZ.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Diagramme des forces**.
2. L’éditeur s’ouvre avec un bloc au repos sur un plan incliné. Modifiez-le, choisissez un autre diagramme dans **Partir de…**, ou choisissez **Vierge**.
3. Cliquez sur **Insérer**.

Pour le modifier plus tard, double-cliquez sur le diagramme, ou sélectionnez-le et cliquez sur **Modifier le diagramme des forces…** dans le panneau de droite.

## Ajouter des forces

La colonne de gauche contient les types de forces. Cliquez sur l’un d’eux, ou appuyez sur sa touche, pour l’ajouter dans sa direction habituelle :

| Force | Touche | Direction initiale | Son intensité |
|---|---|---|---|
| Poids | `W` | verticale vers le bas | *mg*, d’après la masse du corps |
| Réaction normale | `N` | perpendiculaire à la surface, vers l’extérieur | calculée |
| Frottement | `F` | vers le haut de la pente, ou vers l’arrière le long du sol | calculée au repos, μ fois la réaction normale en glissement |
| Tension | `T` | le long de sa corde | donnée |
| Force appliquée | `A` | vers la droite | donnée |
| Traînée | `D` | vers le haut | donnée |
| Ressort | `S` | vers l’arrière le long de la surface | donnée |
| Autre | `O` | à 45° | donnée |

Vous pouvez aussi faire glisser depuis le corps pour tracer une force appliquée selon n’importe quel angle.

Faites glisser la flèche d’une force pour la faire pivoter. Si son intensité est donnée, le glissement la règle aussi. Les angles s’alignent par pas de 5°, ainsi que sur l’horizontale, la verticale, la direction de la surface et sa perpendiculaire. Maintenez `Alt` pour la faire pivoter librement. Sélectionnez une force pour la régler précisément dans le panneau de droite :

- **Étiquette** : en TeX, avec des boutons pour les noms usuels.
- **Intensité** : **Donnée** en newtons, **Calculée**, **D’après la masse** (poids) ou **μ × la réaction normale** (frottement).
- **Direction** : un angle par rapport à l’horizontale ou à la surface. La réaction normale est à 90° de la surface et le frottement lui est parallèle : toutes deux suivent donc le plan incliné quand vous l’inclinez.
- **Afficher ses composantes** selon les axes du diagramme, sous forme de flèches en pointillés avec leurs propres étiquettes, comme *mg* sin θ.
- **Indiquer son angle** par rapport à l’horizontale, à la verticale, à la surface ou à la normale.
- **Dessiner sa corde**, pour les tensions et les tractions.
- **Couleur** et l’**étape** à laquelle elle apparaît.

## Le corps, son environnement et son mouvement

Quand aucune force n’est sélectionnée, le panneau de droite permet de régler :

- **Corps** : une boîte, une balle ou un point, avec une étiquette et une masse.
- **Environnement** : aucun, un sol, un plan incliné (avec un curseur pour son angle), un mur ou un plafond. Un diagramme des forces au sens strict montre le corps seul : **Dessiner l’environnement** peut donc être désactivé.
- **Mouvement** :
  - **Au repos ou uniforme** : les forces calculées prennent les valeurs qui équilibrent les autres, de sorte que Σ*F* = 0.
  - **Glisse sur la surface** : l’accélération le long de la surface est calculée aussi.
  - **Libre** : rien n’est calculé, et *a* = Σ*F* / *m*.
- **Dessin** : si les forces partent du centre (l’usage en physique d’initiation) ou de leur point d’application, les axes (horizontaux ou parallèles à la surface), l’échelle en newtons par centimètre de flèche, les valeurs sur les étiquettes et la force résultante.

Le haut du panneau indique toujours le bilan des forces : chaque intensité et son origine, Σ*F*, *a*, et tout ce qui demande votre attention.

## Calculer les inconnues

Jusqu’à deux forces peuvent être calculées, ou une force et l’accélération en cas de glissement. Par exemple :

- Un bloc au repos sur un plan incliné : la réaction normale et le frottement statique.
- Un bloc qui glisse vers le bas avec frottement cinétique : la réaction normale et son accélération.
- Un panneau suspendu à deux cordes : les deux tensions.

Si un résultat est négatif, la flèche est dessinée dans son sens réel, et le panneau explique ce que cela signifie. Un frottement négatif est orienté dans l’autre sens. Une réaction normale négative signifie que le corps quitterait la surface, et une tension négative qu’une corde devrait pousser. Plus de deux inconnues, ou deux inconnues sur une même droite, ne peuvent pas être calculées, et le panneau l’indique.

## Présenter

Attribuez des étapes aux forces pour construire le diagramme au fil de votre discours. Chaque force se trace depuis son point d’application, puis son étiquette, ses composantes et son repère d’angle apparaissent en fondu. La force résultante peut avoir sa propre étape, généralement la dernière. Les étapes peuvent avoir des légendes, à rédiger dans la section **Étapes** quand aucune force n’est sélectionnée. **Estomper les étapes précédentes** atténue ce qui précède. **Aperçu de la construction** fait défiler les étapes dans l’éditeur.

La force résultante est dessinée en pointillés à côté du diagramme, pour ne pas se superposer aux forces dont elle est la somme.

Un PDF comporte une page par étape. L’export PowerPoint inclut le diagramme sous forme d’image.

## TikZ

**Copier le TikZ** (dans l’éditeur ou dans le panneau de droite) copie le diagramme en TikZ simple. Il nécessite `\usetikzlibrary{arrows.meta, patterns}`. Chaque force est une flèche en coordonnées polaires depuis son point d’application, comme `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, ce qui permet de modifier facilement son angle et sa longueur à la main.
