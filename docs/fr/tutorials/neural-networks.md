---
source: 96ed4067c7ad
---

# Réseaux de neurones

Écrivez un réseau sous forme de texte, une couche par ligne. Parallax calcule la forme de chaque tenseur et les paramètres de chaque couche, signale une connexion qui ne convient pas et dessine le réseau sous forme de blocs, de tenseurs 3D, de neurones ou d’un tableau récapitulatif. Cliquez sur une couche pour zoomer : sur ses tenseurs, puis sur les canaux et les unités d’un tenseur, puis sur le calcul d’une unité, avec sa somme pondérée et sa fonction d’activation.

## En créer un

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Réseau de neurones**.
2. L’éditeur s’ouvre avec LeNet-5. Modifiez-le, ou choisissez un autre réseau dans **Partir de…** : un réseau entièrement connecté pour MNIST, ResNet-18, un U-Net, le Transformer, un Vision Transformer (ViT-B/16) ou un classifieur LSTM.
3. Cliquez sur **Insérer**.

Pour le modifier ensuite, double-cliquez sur le schéma, ou sélectionnez-le et cliquez sur **Modifier le réseau de neurones…** dans le panneau de droite.

## Écrire la spécification

La spécification se trouve à gauche de l’éditeur : une couche par ligne, ou plusieurs séparées par des virgules. Le tenseur passe de chaque couche à la suivante. Les formes omettent la dimension du lot et placent les canaux en premier, comme dans PyTorch.

| Écrire | Pour |
|---|---|
| `784 -> 128 relu -> 10` | Un réseau entièrement connecté en une ligne : une entrée, puis des couches linéaires, chacune avec ce qui la suit |
| `input 3x224x224` | Une image. `input 784` est un vecteur, `input 64 tokens` des identifiants de tokens, `input 50x300` une séquence de 50 vecteurs de 300 |
| `conv 64 k3 s2 p1` | 64 filtres, 3×3, pas de 2, marge de 1. Aussi `same`, `d2` (dilatation), `g32` (groupes), `nobias` |
| `bn @main` | Nomme le tenseur produit par cette couche. Une ligne contenant seulement `@r` nomme le tenseur obtenu jusque-là |
| `add @x`, `concat @e1` | Une connexion résiduelle, ou le saut d’un U-Net, qui joint le tenseur obtenu jusque-là à un tenseur nommé. `addnorm @r` est l’Add & Norm d’un transformer |
| `from @x` | Démarre une branche à partir d’un tenseur nommé, dessinée à côté du chemin principal : un raccourci de projection, ou un chemin d’un module Inception |
| `block "Encoder" x6 collapsed` … `end` | Un bloc, encadré avec 6× à côté et compté six fois ; `collapsed` le dessine comme une seule boîte jusqu’à ce qu’on l’ouvre. Un bloc répété doit rendre la forme qu’il reçoit |
| `column "Decoder"` | Une deuxième pile à côté de la première, avec sa propre entrée ; `crossattn 8 @enc` lit la première |
| `turn` | Renvoie le réseau dans l’autre sens, en alignant les couches sur les tenseurs qu’elles reçoivent : le U d’un U-Net |
| `"Label"` | Ce qu’affiche la boîte d’une couche, à la place du nom généré |
| `# …` | Un commentaire |

Les couches sont `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` et `gru`, avec les alias habituels (`dense`, `fc`, `conv2d`, `mha`).

Sous la spécification, l’éditeur compte les paramètres du réseau, les paramètres entraînables tels que PyTorch les compte. Un problème, comme un saut entre des tenseurs qui ne correspondent pas, est listé avec sa ligne et la correction ; cliquez dessus pour sélectionner cette ligne.

## Quatre vues

Sous le canevas, choisissez le mode de dessin :

- **Blocs** : une boîte par couche, colorée selon son type, avec les formes sur les flèches. Le réseau s’écoule vers le bas, vers le haut (comme dans l’article du Transformer) ou vers la droite ; une longue chaîne vers la droite revient à la ligne pour remplir la diapositive. Les sauts descendent sur le côté jusqu’à un ⊕, les branches occupent des couloirs à côté du chemin principal, et les blocs sont encadrés. **Replier normalisations et activations** place BatchNorm, ReLU et Dropout sur la couche qui les précède, en deuxième ligne, comme dans la plupart des figures d’articles.
- **Tenseurs** : la sortie de chaque couche sous forme de bloc 3D, dimensionné selon ses canaux, sa hauteur et sa largeur, dans le style de la figure d’AlexNet.
- **Neurones** : un cercle par unité avec toutes les connexions, pour les petits réseaux entièrement connectés.
- **Tableau** : la forme de sortie et les paramètres de chaque couche, avec le total.

Cliquez sur un bloc replié pour l’ouvrir, et sur le nom d’un bloc ouvert pour le fermer. Les blocs restent ouverts ou fermés sur la diapositive tels que vous les laissez.

## Zoomer

Cliquez sur une couche pour zoomer. Le nouveau niveau naît de ce sur quoi vous avez cliqué, et le fil d’Ariane au-dessus permet de remonter ; Esc dézoome d’un niveau.

| Niveau | Ce qu’il montre | Cliquer pour aller à |
|---|---|---|
| Couche | Ce qui entre, chaque opération sous forme de flèche étiquetée, ce que produit chaque étape, et ce qu’elle apprend en dessous : les filtres et le biais d’une convolution, les γ et β d’un BatchNorm replié, les W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> de l’attention et ses poids d’attention. La fiche donne la formule de chaque opération | N’importe quel tenseur |
| Tenseur | Un vecteur sous forme de ses unités, une image sous forme de grille de ses canaux, une séquence ou une matrice de poids sous forme de carte de chaleur | Un canal ou une unité |
| Canal | Une carte de caractéristiques, chaque unité étant une cellule | Une unité |
| Unité | Ses entrées, chaque poids étant une ligne dont l’épaisseur indique sa taille et la couleur son signe, vers Σ avec le biais ; puis chaque étape repliée ; la fonction d’activation tracée avec le z et le f(z) de cette unité marqués ; la sortie. L’unité d’une convolution montre où elle regarde dans l’entrée, celle d’un max pool quelle entrée l’a emporté, celle d’un softmax sa part face aux autres classes | Une entrée : l’unité qui l’a produite, une couche en arrière |

Remonter de clic en clic les entrées d’une unité fait parcourir une valeur à rebours dans le réseau, unité par unité : c’est une propagation avant faite à la main.

Les valeurs sont illustratives, et indiquées comme telles. Les poids sont des nombres aléatoires à graine fixe, les filtres de convolution ont une moyenne nulle pour que les cartes de caractéristiques réagissent aux contours, et une couche est calculée exactement à partir de celle du dessous chaque fois que c’est rapide, pour que les niveaux concordent entre eux. Dans LeNet-5, chaque nombre, de l’entrée aux probabilités des classes, provient d’une véritable propagation avant dans un réseau aléatoire.

L’onglet **Fiche** à droite décrit ce que vous pointez, ou le niveau où vous êtes.

## Sur la diapositive

Dans l’onglet **Paramètres** :

- **Titre** : le nom du réseau, dans sa fiche et au début du fil d’Ariane.
- **Couleurs**, pour une diapositive sombre ou claire.
- **Sur la diapositive** : la diapositive montre le réseau entier, ou zoomez quelque part et cliquez sur **Afficher ce niveau sur la diapositive** pour vous y arrêter.
- **Pendant la présentation** : avec **Les clics zooment**, la diapositive présentée fonctionne comme le canevas de l’éditeur : pointez une couche pour voir sa fiche, cliquez pour zoomer, cliquez sur le fil d’Ariane pour revenir. **Fiches seulement** la garde immobile.

## Construction progressive

Dans l’onglet **Étapes**, ajoutez les étapes dans l’ordre où elles arrivent :

- **Construire couche par couche** : une étape de diapositive par couche.
- **Propagation avant** et **Rétropropagation** : chacune éclaire les couches dans l’ordre, une étape de diapositive par couche ; la rétropropagation part de la sortie et remonte, dans une autre couleur.
- **Ouvrir** ou **fermer** un bloc.
- **Zoomer ici comme étape** : zoomez quelque part sur le canevas, puis ajoutez-la, et la diapositive zoome à cet endroit à cette étape. **Revenir au réseau** dézoome.

Une étape dont le bloc ou l’endroit n’existe plus après une modification est signalée. Cliquez sur **Prévisualiser la construction** pour la parcourir comme la diapositive présentée le fera (→ et ←). **Première étape à l’étape de diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive. Dans un PDF, chaque étape a sa propre page, et PowerPoint reçoit le schéma dans son état au repos.

## PyTorch

L’onglet **PyTorch** écrit un `nn.Module` pour la spécification : les blocs répétés deviennent leurs propres classes dans une `ModuleList`, les tenseurs nommés deviennent des variables, et la sortie de l’encodeur arrive dans un décodeur sous forme d’argument. **Copier le code** le place dans le presse-papiers.
