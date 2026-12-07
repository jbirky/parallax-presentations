---
source: 48c4becfb25f
---

# Molécules

Placez une molécule ou une protéine en 3D sur une diapositive, depuis PubChem, la Protein Data Bank ou votre propre fichier de structure. Vous pouvez la faire pivoter et zoomer sur le canevas, et votre public comme vous pouvez la faire pivoter pendant la présentation. Les molécules sont affichées avec [3Dmol.js](https://3dmol.org).

## Ajouter une molécule

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Molécule**.
2. Choisissez la source de la structure :
   - **PubChem** : saisissez le nom ou le CID d’un composé (`caffeine`, `aspirin`, `2519`). Vous obtenez la forme 3D calculée par PubChem.
   - **Protein Data Bank** : saisissez un identifiant PDB (`1UBQ`, `4HHB`). Les entrées trop volumineuses pour le format PDB sont fournies en mmCIF.
   - **Fichier** : importez un fichier PDB, mmCIF, SDF, MOL, MOL2, XYZ, PQR ou GRO, jusqu’à 50 Mo.
3. Cliquez sur **Ajouter**.

La structure est enregistrée avec la présentation, comme une image importée : la présentation n’a donc besoin ni de PubChem, ni de la PDB, ni d’internet.

Pour utiliser une autre structure plus tard, sélectionnez la molécule et cliquez sur **Changer de molécule…** dans le panneau de droite. Vos réglages de style sont conservés.

## La faire pivoter

Lorsqu’une molécule est sélectionnée sur le canevas, et chaque fois qu’elle est présentée :

- Faites glisser pour la faire pivoter.
- Faites défiler pour zoomer.
- Faites glisser avec Ctrl (ou avec le bouton du milieu) pour la déplacer.

Pour déplacer l’élément lui-même sur le canevas, cliquez d’abord en dehors, puis faites-le glisser.

## Vue de départ

Une molécule est d’abord cadrée pour tenir entièrement. Pour qu’elle démarre sous un autre angle, faites-la pivoter sur le canevas et cliquez sur **Conserver cette vue** dans le panneau de droite. **Réinitialiser la vue** revient au cadrage par défaut.

## Style

| Réglage | Effet |
|---|---|
| **Style** | **Auto** affiche les protéines et les acides nucléiques en ruban et tout le reste en boules et bâtons. Vous pouvez aussi choisir Ruban, Boules et bâtons, Bâtons, Sphères ou Fil de fer. En mode ruban, les ligands et les ions sont affichés en boules et bâtons avec des carbones verts, et l’eau est masquée. |
| **Couleur** | **Auto** colore un ruban en arc-en-ciel de l’extrémité N-terminale à l’extrémité C-terminale, et les atomes par élément. Vous pouvez aussi colorer par élément, par chaîne, en arc-en-ciel ou par structure secondaire. |
| **Arrière-plan** | Transparent par défaut, pour laisser voir la diapositive derrière. Décochez **Transparent** pour lui donner sa propre couleur. |
| **Afficher les hydrogènes** | Affiche les atomes d’hydrogène si le fichier en contient. |
| **Afficher la surface** | Ajoute une surface moléculaire translucide. Pour les grandes protéines, le calcul prend quelques secondes. |
| **Rotation automatique** | La fait tourner lentement tant qu’elle est affichée. La saisir arrête la rotation. |

## Citer PubChem

Pour un composé issu de PubChem, cliquez sur **Citer PubChem** dans la section **Citation** du panneau de droite. Parallax récupère la fiche du composé sur PubChem et :

- ajoute à votre bibliothèque la citation PubChem du composé, telle que la fournit son bouton **Cite** : *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, avec un lien vers la fiche, et
- la crédite sous la molécule par **PubChem CID 2519**, avec un lien vers le conformère 3D du composé, comme PubChem le demande pour toute réutilisation d’une structure 3D.

La légende cite l’entrée de la bibliothèque : la fiche apparaît donc sur la [diapositive des références](/tutorials/citations#references-slide). Citer à nouveau le même composé réutilise l’entrée existante. Vous pouvez modifier le texte, la couleur et la position de la légende comme pour une image ([Citations d’images](/tutorials/citations#image-and-molecule-citations)).

## Impression et export

- **PDF** : affiche la molécule dans sa vue de départ, immobile.
- **HTML hors ligne** : inclut la structure elle-même, mais charge 3Dmol.js depuis internet, comme les modèles 3D chargent leur visionneuse.
- **PowerPoint (.pptx)** : les molécules sont omises, comme les autres contenus intégrés.

Un clic sur une molécule la fait pivoter : elle ne peut donc pas avoir sa propre action au clic. Le clic ou le survol d’un autre élément peut néanmoins l’afficher ou la masquer.

## Équations chimiques

Pour écrire une réaction dans une zone de texte ou un bloc LaTeX, utilisez `\ce{…}`. Voir [Équations chimiques](/tutorials/using-latex#chemical-equations).
