---
source: a4af921c19c5
---

# Comparaison d’images et zoom profond

Une visionneuse d’images affiche une image dans laquelle vous pouvez zoomer très loin pendant la présentation, ou deux images à comparer : un tableau et sa radiographie, des scans avant et après traitement, une rue hier et aujourd’hui. Vous pouvez enregistrer des vues, comme une signature ou une lésion, et chaque clic sur la diapositive vole jusqu’à la suivante avec sa légende.

## En créer une

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Médias**, choisissez **Visionneuse d’images**, puis **Zoom profond** ou **Comparer deux images**.
2. Importez une image, ou collez son adresse et cliquez sur **Utiliser**. Utilisez la plus grande version dont vous disposez : en zoomant, on voit ses propres pixels.
3. Pour comparer, ajoutez une deuxième image en dessous.
4. Donnez à chaque image un texte alternatif, et une étiquette si vous en voulez une dessus, comme *Avant* et *Après*.
5. Cliquez sur **Insérer**.

Double-cliquez sur la visionneuse dans la diapositive pour la modifier à nouveau. Le canevas montre la vue de départ.

## Comparer deux images

| Comparaison | Ce qu’elle fait |
|---|---|
| **Curseur** | Les deux images au même endroit, avec une séparation à faire glisser entre elles, de gauche à droite ou de haut en bas |
| **Fondu** | La deuxième image apparaît en fondu sur la première, avec un curseur en dessous |
| **Côte à côte** | L’une à côté de l’autre ou l’une au-dessus de l’autre, zoomées et déplacées ensemble |

La deuxième image est dessinée dans le cadre de la première. Si elles ne correspondent pas, ouvrez **Aligner la deuxième sur la première** et modifiez son décalage vers la droite et vers le bas, ainsi que sa taille.

## Vues par étapes

1. Faites défiler pour zoomer et faites glisser pour déplacer jusqu’à ce que l’image montre ce que vous voulez. Pour une comparaison, réglez aussi la séparation ou le fondu.
2. Cliquez sur **Ajouter cette vue** et écrivez une légende si vous le souhaitez.
3. Ajoutez la vue suivante. Réorganisez-les avec les flèches, ou utilisez le bouton cible pour en régler une sur ce que vous voyez maintenant.
4. **Aperçu des étapes** les joue comme le fera votre diapositive.

**Utiliser cette vue** sous **Vue de départ** définit ce qui s’affiche à l’ouverture de la diapositive. Les vues comptent avec les autres étapes de la diapositive à partir de **Première à l’étape de diapositive**.

## Présenter

- Faites défiler ou pincez pour zoomer, faites glisser pour déplacer, et double-cliquez pour zoomer. Les boutons zooment aussi, et le dernier affiche à nouveau l’image entière.
- Quand vous êtes zoomé, une petite carte montre où vous êtes.
- L’étape suivante part de l’endroit où vous vous êtes déplacé. En revenant sur la diapositive, la visionneuse reprend la vue de son étape.
- Le clavier change toujours de diapositive.
- Sur une [diapositive défilante](/tutorials/scrolling-slides), la molette fait défiler la diapositive. Maintenez `Ctrl` pour zoomer, ou utilisez les boutons.

Un PDF contient une page par vue. PowerPoint reçoit l’image entière, ou les deux côte à côte.

## Images de musées et de bibliothèques (IIIF)

De nombreux musées et bibliothèques publient de très grandes images via [IIIF](https://iiif.io). Collez l’adresse IIIF d’une image, se terminant par `info.json` ou du type `…/full/max/0/default.jpg`, et seules les parties sur lesquelles vous zoomez sont chargées, aussi nettes que le musée les possède.

Elles proviennent du musée pendant que vous présentez, il faut donc une connexion internet. La version réduite en dessous n’est pas non plus conservée avec votre présentation. Pour présenter hors ligne, téléchargez l’image et importez-la. Vérifiez la licence de l’image et créditez-la sur la diapositive.

## Limites

- Une image importée est chargée en entier, donc une image de plus de 100 mégapixels environ peut être lente ou échouer sur certains appareils.
- Les fichiers de microscopie de lames entières (SVS, NDPI) et les images médicales (DICOM) doivent d’abord être exportés en JPEG ou PNG. Retirez tout ce qui permet d’identifier un patient, y compris le texte incrusté dans l’image.
- La visionneuse est destinée à l’enseignement et aux exposés, pas au diagnostic.
