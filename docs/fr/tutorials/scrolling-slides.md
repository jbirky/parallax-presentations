---
source: 39bff68efd5d
---

# Diapositives défilantes

Une diapositive tient normalement sur un écran. Donnez-lui un canevas plus haut ou plus large et elle devient une diapositive défilante : le public voit un écran à la fois, et vous faites défiler le reste avant de passer à la suite, vers le bas ou sur le côté. Le défilement vers le bas convient à tout ce qui est trop long pour un écran sans devoir être découpé en plusieurs diapositives, comme une démonstration, une figure haute ou la présentation pas à pas d’un code. Le défilement horizontal convient à une frise chronologique, à un large panorama ou à un processus qui se lit de gauche à droite.

## Faire défiler une diapositive

1. Cliquez sur une partie vide du canevas pour qu’aucun élément ne soit sélectionné.
2. Dans l’inspecteur à droite, ouvrez l’onglet **Diapositive**, puis **Avancé**, puis **Défilement**.
3. Choisissez **↓ Vertical** ou **→ Horizontal**.
4. Choisissez la longueur du canevas : **1.5×**, **2×** ou **3×** l’écran, ou saisissez une hauteur (ou une largeur) en pixels et appuyez sur `Enter` (jusqu’à 8 écrans).

Le canevas prend la nouvelle taille et se dézoome pour tenir dans la fenêtre. Une ligne pointillée marque la fin de chaque écran, avec les libellés **écran 2**, **écran 3**, etc., et la diapositive affiche un badge **DÉFILEMENT ↓ 2×** ou **DÉFILEMENT → 2×** sur le canevas et **⇕ 2×** ou **↔ 2×** sur sa miniature. Placez les éléments où vous voulez.

Une diapositive défile dans un seul sens à la fois. Passer de **Vertical** à **Horizontal** conserve le nombre d’écrans, mais les éléments restent à leur place : ceux placés sur un écran suivant se retrouvent hors du canevas jusqu’à ce que vous les déplaciez ou reveniez au sens précédent.

Choisissez **Désactivé** pour revenir à un seul écran. Les éléments situés au-delà du premier écran gardent leur place, rien n’est donc perdu : ils sont simplement hors de vue jusqu’à ce que le canevas soit de nouveau allongé, et la section **Défilement** indique combien il y en a.

Un arrière-plan en dégradé ou en image couvre tout le canevas et défile avec lui, tel qu’il apparaît dans l’éditeur. Le pied de page et le numéro de page restent en bas de l’écran.

## Épingler un élément

Un élément épinglé reste à l’écran pendant que tout le reste défile, comme un titre qui ne bouge pas ou une figure à laquelle renvoie une colonne de texte.

1. Sélectionnez l’élément.
2. Dans le panneau **Propriétés**, cochez **Épingler pendant le défilement**. Cette option n’apparaît que sur une diapositive défilante.

Un élément épinglé est positionné par rapport à l’écran et non au canevas : il se place donc dans le premier écran, et affiche le libellé **ÉPINGLÉ** dans l’éditeur.

## Présenter

Une diapositive défilante se fait défiler avec la molette de la souris, le pavé tactile ou le doigt. Les touches ne la font pas défiler : `→`, `Space` et `Page Down` passent à la diapositive suivante (ou affichent le fragment suivant), et `←` et `Page Up` reviennent en arrière, comme sur toute diapositive. Une télécommande change donc toujours de diapositive.

| Commande | Sur une diapositive à défilement vertical | Sur une diapositive à défilement horizontal |
|-------|------------------------------|----------------------------------|
| Molette, pavé tactile | Fait défiler la diapositive, y compris au-dessus des contenus HTML et p5 intégrés, sauf si le contenu intégré utilise lui-même la molette (un graphique zoomable, par exemple) | Fait défiler la diapositive latéralement : une molette classique verticale fonctionne aussi |
| Tactile | Glisser vers le haut ou le bas fait défiler la diapositive ; balayer sur le côté change de diapositive | Balayer sur le côté fait défiler la diapositive ; un balayage commencé à la fin passe à la diapositive suivante, et un balayage commencé au début revient en arrière |
| Touches | Changent de diapositive et affichent les fragments, comme sur toute diapositive | Changent de diapositive et affichent les fragments, comme sur toute diapositive |

En arrivant sur une diapositive défilante depuis la précédente, on commence au début. En y revenant depuis la suivante, on la retrouve là où on l’avait laissée. Une fine barre sur le bord droit (ou sur le bord inférieur, pour une diapositive horizontale) indique où vous en êtes.

Les **fragments** apparaissent un par un avec les touches, comme sur toute diapositive. Un fragment qui apparaît hors de l’écran est amené dans le champ par défilement.

**Dessiner sur la diapositive** pendant la présentation place l’encre sur le canevas : elle défile donc avec ce que vous avez annoté. Avec le stylo activé, la molette fait toujours défiler la diapositive, et une fois que vous avez dessiné avec un stylet, faire glisser un doigt dans le sens du défilement la fait aussi défiler.

Les liens de partage, la visionneuse en direct et les fichiers HTML exportés défilent de la même façon. Dans une session en direct, chaque spectateur fait défiler la diapositive de son côté ; votre position de défilement ne lui est pas transmise.

## Exporter

- **PDF** produit une page par écran, avec tous les fragments de la diapositive affichés, les éléments épinglés sur chaque page et le même numéro de page sur chacune.
- **PowerPoint** produit de la même façon une diapositive par écran, avec les notes de l’orateur sur la première.
