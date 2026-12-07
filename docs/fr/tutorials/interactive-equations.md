---
source: 0d7a159a7490
---

# Équations interactives

Expliquez une équation morceau par morceau. Marquez certaines de ses parties comme des termes, donnez à chacun une couleur, une étiquette et une courte explication : pendant la présentation, chaque appui sur → colore le terme suivant, estompe les autres et affiche son étiquette. Les lecteurs d’une présentation partagée peuvent pointer un terme pour voir ce qu’il signifie.

## En créer une

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Maths et code**, cliquez sur **Équation interactive**.
2. Saisissez le LaTeX de l’équation dans **Équation**, à gauche. La palette de symboles en dessous insère des symboles au curseur. La partie droite affiche l’équation telle qu’elle apparaîtra sur la diapositive.
3. Marquez ses termes (voir ci-dessous), puis cliquez sur **Insérer**.

Pour la modifier plus tard, double-cliquez sur l’équation, ou sélectionnez-la et cliquez sur **Modifier l’équation…** dans le panneau de droite.

## Marquer les termes

En mode **Sélectionner des termes**, cliquez sur une partie de l’équation affichée pour la sélectionner :

- Cliquez sur un symbole pour le sélectionner. Cliquez à nouveau pour élargir la sélection autour de lui : le numérateur qui le contient, puis la fraction entière, et ainsi de suite.
- Faites glisser d’un symbole à un autre pour sélectionner tout ce qui se trouve entre les deux.
- `Shift`-cliquez pour étendre la sélection.
- Sélectionner du texte dans le champ **Équation** sélectionne la même partie dans l’affichage.

Quand la partie voulue est entourée, cliquez sur **Créer un terme** ou appuyez sur `Enter`. Le terme apparaît dans la liste **Termes**, où vous lui donnez :

- une **couleur** : cliquez sur la pastille pour la palette, ou sur **+** pour n’importe quelle couleur
- une **étiquette**, par exemple *Vraisemblance*
- une **explication**, une courte ligne affichée avec l’étiquette

L’ordre de la liste est l’ordre dans lequel les termes sont parcourus ; les flèches avancent ou reculent un terme. La corbeille retire un terme mais conserve ses maths.

Dans le LaTeX, un terme s’écrit `\term{name}{…}`, vous pouvez donc aussi saisir les termes vous-même :

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

Un même nom peut être utilisé à plusieurs endroits, qui sont alors colorés ensemble. Un terme peut aussi contenir d’autres termes.

## Étiquettes

Choisissez comment les termes sont étiquetés sous **Étiquettes** :

| Style | Ce qu’il affiche |
|-------|---------------|
| Repère (par défaut) | Un cadre teinté autour du terme, relié par un trait à une carte contenant son étiquette et son explication |
| Accolade | Une accolade sous le terme (au-dessus pour un numérateur) avec son étiquette et son explication |
| Phrase | Une phrase sous l’équation dont les passages prennent la couleur des termes qu’ils décrivent |

Pour **Phrase**, saisissez la phrase, sélectionnez-y des mots, puis cliquez sur le terme qu’ils décrivent sous **Lier les mots sélectionnés à**. Un passage lié s’écrit `[words](name)`.

Un terme situé dans la moitié supérieure de l’équation, comme un numérateur, est étiqueté au-dessus, et les autres en dessous. Quand tous les termes sont étiquetés en même temps, les étiquettes qui se chevaucheraient se décalent ou passent sur une autre ligne. Les étiquettes peuvent dépasser du cadre de l’élément : laissez donc de la place autour sur la diapositive. La ligne pointillée dans l’aperçu de l’éditeur marque le bord du cadre, que l’on règle avec **Cadre** sous **Taille**.

## Présentation

Sous **Présentation**, choisissez comment les termes sont montrés :

- **Colorer un terme par étape** : chaque appui sur → (ou sur une télécommande) colore le terme suivant et affiche son étiquette. ← revient en arrière.
- **Colorer un terme quand le pointeur le survole** : tous les termes sont colorés, et pointer l’un d’eux (ou le toucher) affiche son étiquette.
- **Les deux** : des étapes pour votre exposé, et le pointage pour ceux qui liront la présentation plus tard.

Les étapes sont comptées avec les fragments de la diapositive. **Premier terme à l’étape** définit l’étape qui colore le premier terme : réglez-la sur 2 si un fragment doit apparaître avant. **Terminer par une étape qui colore tous les termes** ajoute une dernière étape qui les étiquette tous, et **Garder les termes précédents légèrement colorés** laisse teintés les termes déjà parcourus.

Cliquez sur **Aperçu** dans l’éditeur pour voir chaque étape telle qu’elle apparaîtra.

Sur le canevas, l’équation affiche tous les termes étiquetés, pour que vous voyiez la place nécessaire aux étiquettes. Dans un PDF, chaque étape a sa propre page, comme les fragments.
