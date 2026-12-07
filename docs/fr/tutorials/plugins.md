---
source: fdb8ac772423
---

# Utiliser des plugins

Les plugins ajoutent des éléments créés par d’autres personnes : graphiques, simulations, schémas. Chacun provient d’un dépôt GitHub public, et un administrateur vérifie chaque version avant qu’elle soit proposée. Parcourez-les dans la [galerie de plugins](https://parallax-presentations.com/plugins), où chacun fonctionne en direct sur sa propre page, ou depuis l’éditeur.

## Installer un plugin

Dans l’éditeur, ouvrez **Insérer** dans la barre d’outils et, sous **Plugins**, choisissez **Parcourir les plugins…** (ou **Outils › Plugins › Parcourir les plugins…**). Sous **Parcourir**, recherchez ou faites défiler, puis choisissez **Installer**. Sur la page d’un plugin dans la galerie, **Installer dans Parallax** fait la même chose, en vous connectant d’abord si nécessaire.

Les éléments d’un plugin installé se trouvent sous **Plugins** dans le menu **Insérer** de la barre d’outils, dans toutes vos présentations. L’installation concerne votre compte : elle ne modifie le menu de personne d’autre.

## Utiliser l’élément d’un plugin

Insérez-le depuis **Insérer › Plugins**, puis déplacez-le et redimensionnez-le comme n’importe quel autre élément. Pour interagir avec lui sur le canevas, sélectionnez-le d’abord : l’élément d’un plugin ne réagit aux clics et au survol que lorsqu’il est sélectionné. La plupart des plugins gardent leurs réglages dans l’élément lui-même, par exemple sous un bouton de réglages dans un coin.

Lorsque l’élément est sélectionné, le panneau des propriétés indique de quel plugin il s’agit, sa version et un lien vers sa page dans la galerie.

L’élément d’un plugin a le même aspect et fonctionne de la même façon quand vous présentez, partagez un lien ou exportez. Il peut lire les jeux de données de la présentation ; voir [Jeux de données en direct](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Versions et mises à jour

Un élément conserve la version du plugin avec laquelle il a été inséré : une nouvelle version ne modifie donc jamais une présentation que vous avez déjà créée.

Lorsqu’une version plus récente est disponible, l’éditeur l’indique au-dessus du canevas, et le panneau des propriétés la propose aussi. **Mettre à jour vers** fait passer tous les éléments de ce plugin dans la présentation à la nouvelle version. Leurs réglages sont conservés, et **Annuler** revient en arrière. **Plus tard** masque la proposition jusqu’à la prochaine ouverture de la présentation.

Si une version est retirée, ses éléments affichent « Ce plugin n’est pas disponible », et l’éditeur propose une version utilisable à la place.

## Désinstaller

Dans **Parcourir les plugins…**, choisissez **Installé** sur le plugin. Il disparaît de **Insérer › Plugins**. Ses éléments déjà présents dans des présentations restent affichés, pour vous et pour toute personne qui ouvre ces présentations : une présentation affiche ses plugins, que la personne qui la consulte les ait installés ou non.

## Ce à quoi un plugin peut accéder

Un plugin s’exécute dans un bac à sable. Il ne peut voir ni votre compte, ni le reste de la présentation, ni la page qui l’entoure. Il voit les réglages de son propre élément et, s’il le demande, les jeux de données de la présentation.

Il ne peut accéder qu’aux sites web listés sous **Accède à** sur sa page dans la galerie. La plupart des plugins n’accèdent à aucun site, et fonctionnent hors ligne et dans les présentations exportées.

## Publier le vôtre

Voir [Écrire des plugins](./writing-plugins.md).
