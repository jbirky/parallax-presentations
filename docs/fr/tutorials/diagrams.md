---
source: c458b0c9a219
---

# Éditeur de schémas

L’éditeur de schémas vous permet de créer des organigrammes, des schémas de systèmes et d’autres illustrations schématiques directement dans Parallax, sans outil externe.

## Ouvrir l’éditeur de schémas

1. Ouvrez **Schémas** dans la barre d’outils (ou **Insérer › Schémas** dans la barre de menus).
2. Sélectionnez **Schéma simple**.

Le même menu propose les autres outils de schémas :

- **Schéma TikZ**, pour les schémas que vous voulez aussi obtenir en code TikZ
- **Diagramme de Feynman** (voir [Diagrammes de Feynman](/tutorials/feynman-diagrams))
- **Schéma de circuit** (voir [Schémas de circuits](/tutorials/circuit-diagrams))
- **Schéma logique** (voir [Schémas logiques](/tutorials/logic-diagrams))
- **Diagramme des forces** (voir [Diagrammes des forces](/tutorials/free-body-diagrams))
- **Diagramme de Venn**, qui ombre les régions désignées par une expression ensembliste (voir [Diagrammes de Venn](/tutorials/venn-diagrams))
- **Chronogramme**, des formes d’onde et des champs de registres dessinés par WaveDrom (voir [Chronogrammes](/tutorials/timing-diagrams))
- **Tracé de rayons**, des lentilles, miroirs, prismes et verres avec chaque rayon tracé et l’image trouvée (voir [Tracés de rayons](/tutorials/ray-diagrams))
- **Réseau de neurones**, des couches écrites sous forme de texte et dessinées en blocs, tenseurs, neurones ou tableau, avec chaque forme et chaque paramètre calculés et des clics qui zooment jusqu’à une seule unité (voir [Réseaux de neurones](/tutorials/neural-networks))
- **Diagramme en barres**, **Graphique linéaire**, **Graphique en cascade** et **Diagramme circulaire**, avec les valeurs des catégories saisies ou collées depuis un tableur (voir [Graphiques](/tutorials/charts))
- **Diagramme de Gantt**, des tâches sur une frise chronologique avec jalons et dépendances, à partir de la syntaxe gantt de Mermaid (voir [Diagrammes de Gantt](/tutorials/gantt-charts))
- **Notation musicale**, des portées et des notes écrites en notation ABC, construites mesure par mesure et jouées (voir [Notation musicale](/tutorials/music-notation))
- **Géométrie**, des constructions à la règle et au compas dont les points peuvent être déplacés (voir [Constructions géométriques](/tutorials/geometry-constructions))
- **Molécule**, une structure 3D à faire tourner pendant la présentation (voir [Molécules](/tutorials/molecules))
- **Tableau périodique**, qui affiche les détails et les électrons de chaque élément quand vous le pointez (voir [Tableau périodique](/tutorials/periodic-table))
- **Harmoniques sphériques**, dessinées en lobes, en sphère colorée, en forme vibrante, en carte du ciel ou en tableau, à faire tourner pendant la présentation (voir [Harmoniques sphériques](/tutorials/spherical-harmonics))

L’éditeur de schémas s’ouvre dans une fenêtre plein écran, avec un canevas sombre et un panneau d’outils à gauche.

## Ajouter des formes

1. Cliquez sur un outil de forme dans le panneau de gauche : **Rectangle**, **Rectangle arrondi**, **Cercle** ou **Losange**.
2. Cliquez n’importe où sur le canevas pour placer la forme.
3. L’outil revient automatiquement à **Sélectionner / Déplacer** une fois la forme placée.

## Ajouter des étiquettes

- **Double-cliquez** sur une forme pour saisir une étiquette directement sur le canevas.
- Ou sélectionnez une forme et saisissez le texte dans le champ **Étiquette** du panneau de gauche.

Appuyez sur Enter ou cliquez ailleurs pour valider.

## Relier des formes par des flèches

1. Cliquez sur l’outil **Flèche** dans le panneau de gauche.
2. Cliquez sur la forme **source** (elle s’entoure de blanc).
3. Cliquez sur la forme **cible**.

Une flèche est tracée entre les deux formes. Les flèches se raccordent automatiquement au bord le plus proche de chaque forme et suivent les formes quand vous les déplacez.

## Mettre en forme les formes

Avant de placer une forme, choisissez ses couleurs dans la section **Style** :

- **Remplissage** : la couleur de fond de la forme (cliquez sur le bouton hachuré pour aucun remplissage)
- **Contour** : la couleur de la bordure de la forme

Pour changer le style d’une forme existante, sélectionnez-la, puis cliquez sur **Appliquer les couleurs** dans la section Sélection.

## Déplacer et modifier les formes

- Cliquez sur une forme pour la sélectionner (contour blanc)
- Faites-la glisser pour la déplacer
- Double-cliquez dessus pour modifier son étiquette
- Cliquez sur **Supprimer** dans le panneau de gauche pour la retirer

## Insérer le schéma

Cliquez sur **Insérer le schéma** en haut à droite. Le schéma est inséré comme élément SVG sur la diapositive en cours. Vous pouvez le redimensionner et le déplacer comme n’importe quel autre élément.

::: tip
Le SVG exporté a un arrière-plan transparent : il s’adapte donc à n’importe quelle couleur d’arrière-plan de diapositive. Les couleurs des formes sont conservées exactement telles que vous les avez définies.
:::

## Exemples d’utilisation

- Schémas d’architecture logicielle
- Organigrammes de processus
- Arbres de décision
- Schémas de topologie réseau
- Cartes conceptuelles
