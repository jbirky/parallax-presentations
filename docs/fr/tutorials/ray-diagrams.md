---
source: 3e9a3b7ec28d
---

# Tracés de rayons

Placez des lentilles, des miroirs, des prismes et du verre sur un axe optique, éclairez-les avec un objet, un faisceau ou un laser, et chaque rayon est tracé : à travers des lentilles et miroirs idéaux, comme dans les manuels, ou à travers du verre réel avec la loi de Snell-Descartes, la réflexion totale interne et la dispersion. Le tracé trouve l’image, applique la relation de conjugaison de la lentille ou du miroir avec vos valeurs, et peut se dessiner rayon par rayon pendant votre présentation.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Tracé de rayons**.
2. L’éditeur s’ouvre sur un appareil photo : un objet au-delà de 2F, une lentille convergente et les trois rayons de construction. Modifiez-le, ou choisissez un autre tracé dans **Partir de…** : une loupe, une lentille divergente, des miroirs concave et convexe, la loi de Snell-Descartes et la réflexion totale interne, un prisme qui décompose la lumière blanche, une lunette de Kepler, l’aberration sphérique, un télescope de Cassegrain, ou la profondeur apparente dans l’eau.
3. Cliquez sur **Insérer**.

Pour le modifier plus tard, double-cliquez sur le tracé ou sélectionnez-le et cliquez sur **Modifier le tracé de rayons…** dans le panneau de droite.

## Éléments et lumière

Cliquez sur un élément ou un type de lumière à gauche pour l’ajouter là où on l’attend probablement : une lentille 15 cm après la dernière, un objet 25 cm avant la première.

| Élément | Rôle |
|---|---|
| Lentille convergente et divergente | Une lentille mince idéale, avec sa distance focale |
| Miroir concave et convexe | Un miroir sphérique, idéal ou (**Sphère exacte**) réel, avec un trou central facultatif |
| Miroir plan | Réfléchit du côté hachuré, sous n’importe quel angle |
| Bloc de verre, prisme, demi-cylindre | Réfractent exactement, avec réflexion totale interne |
| Lentille en verre | Deux surfaces sphériques et une épaisseur ; le panneau donne sa distance focale d’après la formule des opticiens |
| Surface de l’eau | Une interface avec un matériau au-delà |
| Diaphragme, écran | Bloquent la lumière hors de l’ouverture, ou toute la lumière |

Les matériaux sont l’eau, l’acrylique, le verre crown, le verre flint et le diamant, ou n’importe quel indice. Chaque indice varie avec la longueur d’onde, c’est ce qui permet à un prisme de disperser la lumière blanche.

La lumière vient d’un **objet** (une flèche dont la pointe émet les rayons de construction et autant d’autres que vous voulez), d’une **source ponctuelle**, d’un **faisceau parallèle** (une étoile, ou la lumière du soleil ; il peut être en lumière blanche) ou d’un **laser** (rouge, vert ou violet).

Les longueurs sont en centimètres, avec l’axe optique le long de y = 0.

## Déplacer les éléments

- Faites glisser un élément pour le déplacer. Les lentilles, miroirs, diaphragmes et écrans glissent le long de l’axe ; maintenez Shift pour les en écarter.
- Une lentille ou un miroir sélectionné affiche son foyer sous forme de point : faites-le glisser pour changer la distance focale, et au-delà de la lentille ou du miroir pour passer de convergent à divergent. Le centre de courbure d’un miroir fonctionne de la même façon.
- Le verre, les miroirs plans et les prismes ont une poignée pour les faire pivoter, et un faisceau ou un laser a un point pour l’orienter.
- Un objet glisse le long de l’axe, et sa pointe change sa hauteur.
- Tout s’aligne par pas de 0,5 cm et de 5°. Maintenez Alt pour placer librement, Shift pour faire pivoter librement.

L’onglet **Ce qu’il fait** du panneau de droite indique ce que fait la lumière, et se met à jour pendant que vous faites glisser :

- Pour un objet : où se trouve l’image (16,7 cm après la lentille · réelle · renversée · ×0,667, plus petite), et la relation de conjugaison de la lentille ou du miroir appliquée avec les valeurs. À travers plusieurs lentilles ou miroirs, un tableau de l’effet de chacun et le grandissement total.
- Pour un laser : la loi de Snell-Descartes avec ses valeurs à chaque surface, et la réflexion totale interne lorsqu’elle se produit.
- Pour un faisceau : de combien un prisme dévie le rouge et le violet, le grossissement d’une lunette, ou l’étalement du foyer d’un miroir sphérique.

En dessous se trouvent les réglages de l’élément sélectionné. Ses **rayons de construction** (parallèle à l’axe, passant par le centre, passant par le foyer, et pour un miroir passant par C ou vers le sommet) peuvent chacun être activés ou désactivés et recevoir une étape.

## Le tracé

Dans l’onglet **Tracé** :

- **Couleurs**, pour une diapositive sombre ou claire.
- **Convention de signes** : réel positif (1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>), comme dans la plupart des cours d’introduction, ou cartésienne (1/v − 1/u = 1/f). Seule l’écriture de la relation dans l’affichage change.
- **Milieu** : air ou eau.
- Ce que montrent les rayons : des flèches, des pointillés remontant vers les images virtuelles, des rayons de construction atteignant une lentille au-delà de son bord (tracés en pointillés jusqu’à leur rencontre avec elle), les normales et les angles θ₁ et θ₂ là où la lumière est déviée, et les réflexions faibles sur le verre.
- L’**image** : si elle est tracée, son libellé et son étape.

## Construction progressive

Attribuez une étape à chaque rayon de construction, à un faisceau ou un laser, et à l’image. Lorsque la diapositive est présentée, chaque rayon se dessine depuis sa source à travers chaque surface rencontrée, puis ses flèches et ses pointillés apparaissent en fondu, puis l’image apparaît. Dans l’onglet **Étapes**, donnez une légende à n’importe quelle étape, avec `$…$` pour les maths (`A ray through $F$ leaves parallel.`), et choisissez **Atténuer les étapes précédentes** pour estomper les rayons déjà expliqués.

Cliquez sur **Aperçu de la progression** pour la parcourir comme la diapositive présentée (→ et ←). **Première étape à l’étape de diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive. Dans un PDF, chaque étape a sa propre page.

## L’exporter

- **TikZ**, dans l’onglet TikZ de l’éditeur ou via **Copier le TikZ** dans le panneau de droite, est du TikZ simple en centimètres (avec `arrows.meta` et `decorations.markings`), chaque rayon étant un chemin que vous pouvez ajuster à la main. **Étapes Beamer** place chaque étape dans `\only<…>`.
- **SVG** copie le dessin sous forme de texte de fichier SVG.
- L’export **PowerPoint (.pptx)** place le tracé sur sa diapositive sous forme d’image.

## Ce qu’il ne fait pas

Les tracés de rayons relèvent de l’optique géométrique en deux dimensions : pas de diffraction, d’interférences ni de polarisation. Les lentilles et miroirs idéaux donnent une image parfaite, sauf si un miroir est rendu exact ou si la lentille est une lentille en verre. À travers le verre, l’image est l’image paraxiale, là où se rejoignent les rayons proches de l’axe, et l’affichage le précise.
