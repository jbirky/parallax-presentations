---
source: 2d797229a185
---

# Vidéo et audio

## Vidéo

### Depuis une URL

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Médias**, cliquez sur **Vidéo depuis une URL…** (ou **Importer une vidéo…** pour un fichier).
2. Collez l’URL d’une vidéo (MP4, WebM ou Ogg).
3. L’élément vidéo apparaît sur la diapositive avec les commandes de lecture.

### Par importation

1. Cliquez sur la flèche d’importation à côté du bouton Vidéo.
2. Sélectionnez un fichier vidéo sur votre ordinateur.
3. Le fichier est envoyé sur le serveur et intégré à la diapositive.

### Propriétés de la vidéo

Sélectionnez l’élément vidéo pour le configurer dans le panneau de droite :

- **Commandes** : afficher ou masquer les commandes de lecture
- **Lecture automatique** : lancer la lecture quand la diapositive devient active
- **Boucle** : recommencer à la fin
- **Muet** : démarrer avec le son coupé (nécessaire pour la lecture automatique dans la plupart des navigateurs)
- **Ajustement** : `contain` ou `cover`
- **Affiche** : une image miniature affichée avant le début de la lecture

::: tip
Pour que la lecture automatique fonctionne dans la plupart des navigateurs, activez aussi **Muet**. Les navigateurs bloquent la lecture automatique avec le son pour éviter les sons indésirables.
:::

## Audio

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Médias**, cliquez sur **Importer un fichier audio…**.
2. Saisissez l’URL d’un fichier audio ou importez un fichier.
3. Un lecteur audio apparaît sur la diapositive.

Les éléments audio proposent les mêmes options que la vidéo : commandes, lecture automatique, boucle et muet.

## Modèles 3D

Montrez une pièce ou un assemblage que vous et votre public pouvez faire tourner.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Médias**, choisissez **Modèle 3D…**.
2. Choisissez un fichier **STL** ou **GLB**. La plupart des logiciels de CAO savent exporter l’un de ces formats (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. Le modèle apparaît sur la diapositive, cadré pour tenir dans l’espace.

Faites glisser pour le faire tourner, utilisez la molette pour zoomer et faites glisser avec le bouton droit pour le déplacer. Cela fonctionne pendant la présentation, et dans l’éditeur une fois le modèle sélectionné.

### Propriétés du modèle

Sélectionnez le modèle pour le configurer dans le panneau de droite :

- **Vue** : l’angle de départ (isométrique, face, dessus ou droite)
- **Axe vertical** : l’orientation du haut. **Auto** utilise Z pour les fichiers STL, le choix habituel en CAO, et Y pour les fichiers GLB, comme le définit glTF. Changez-le si le modèle est couché sur le côté.
- **Couleur (STL)** : la couleur d’un fichier STL qui n’en a pas. Les fichiers GLB conservent leurs propres matériaux.
- **Arrière-plan** : transparent par défaut, pour laisser voir la diapositive
- **Rotation automatique** : tourne lentement, avec une pause pendant que quelqu’un le fait glisser
- **Afficher les arêtes** : souligne les arêtes vives, comme dans les logiciels de CAO
- **Remplacer le fichier STL / GLB** : charger un nouvel export en conservant les réglages

::: tip
Exportez les fichiers GLB sans compression Draco ni meshopt : la visionneuse ne sait pas encore les lire. Pour les fichiers STEP ou IGES, exportez d’abord un STL ou un GLB depuis votre logiciel de CAO.
:::
