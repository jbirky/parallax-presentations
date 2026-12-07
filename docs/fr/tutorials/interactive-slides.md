---
source: 7801c92541a5
---

# Liens, actions au clic et au survol

Créez des diapositives qui réagissent aux clics et au survol, comme un site web : des boutons qui mènent à une autre diapositive, du texte lié à une diapositive, des onglets qui changent ce qui est affiché, des éléments qui apparaissent au clic, des étiquettes qui s’affichent tant que le pointeur est sur une partie d’un schéma, ou encore des cartes qui se retournent et des réponses qui passent au vert. Les actions au clic et au survol fonctionnent pendant la présentation, dans les fichiers HTML exportés et sur les liens de partage.

## Lier du texte à une diapositive

1. Double-cliquez sur un élément de texte et sélectionnez les mots à lier.
2. Cliquez sur **Ajouter un lien** dans la barre d’outils du texte, ou appuyez sur `Ctrl+K`.
3. Choisissez **Diapositive** en haut de la boîte de dialogue, sélectionnez la diapositive, puis cliquez sur **Insérer**.

Les liens vers une diapositive pointent vers la diapositive elle-même et non vers sa position : ils continuent donc de fonctionner si vous réorganisez les diapositives. Choisissez plutôt **Page web** pour créer un lien vers une adresse web.

## Actions au clic

N’importe quel élément peut déclencher une action lorsqu’on clique dessus pendant la présentation :

1. Sélectionnez l’élément.
2. Dans l’inspecteur à droite, ouvrez l’onglet **Animer** et repérez **Interactions**.
3. Choisissez ce qui se passe dans **Au clic** :

| Au clic | Effet |
|----------|--------------|
| Aller à la diapositive | Mène à la diapositive choisie |
| Diapositive suivante, Diapositive précédente | Avance ou recule d’une diapositive |
| Afficher, masquer ou modifier des éléments | Affiche, masque ou bascule d’autres éléments de la même diapositive, ou les met dans des [états](#states) |
| Ouvrir une page web | Ouvre une adresse `https://`, `http://` ou `mailto:`, dans un nouvel onglet sauf si vous décochez **Ouvrir dans un nouvel onglet** |

Les éléments dotés d’une action au clic portent un petit badge bleu sur le canevas, comme **↗ Diapositive** ou **◐ Afficher/masquer**, et ceux dotés d’une action au survol indiquent **◑ Survol**.

Pendant la présentation, les éléments cliquables affichent un pointeur et réagissent au survol. **Style au survol** définit comment : **Éclaircir** (par défaut), **Soulever**, **Agrandir** ou **Rien**. On peut aussi les atteindre avec `Tab` et les activer avec `Enter` ou `Space`.

Quelques points à savoir :

- Une action au clic définie sur un élément groupé s’applique à tout le groupe : chaque partie d’un bouton groupé fonctionne.
- Les intégrations HTML, les croquis p5.js, les vidéos, l’audio, les dessins et les plugins gèrent leurs propres clics : ils n’ont donc pas d’action au clic ni au survol. Un clic ou un survol sur un autre élément peut néanmoins les afficher ou les masquer.
- Une image avec **Cliquer pour agrandir** ou **Texte contextuel** effectue cette action au clic. Désactivez ces options pour lui attribuer une autre action au clic.
- Un lien placé dans le texte d’un élément cliquable est suivi à la place de l’action de l’élément.

## Actions au survol

Un élément peut aussi afficher ou masquer d’autres éléments tant que le pointeur est dessus :

1. Sélectionnez l’élément.
2. Dans **Interactions**, réglez **Au survol** sur **Afficher, masquer ou modifier des éléments**.
3. Réglez chaque élément de la liste sur **Afficher** ou **Masquer**.

Pendant la présentation :

- Ce qu’un survol affiche ou masque revient à son état précédent dès que le pointeur quitte l’élément. Un court délai est prévu, pour que le pointeur puisse franchir un espace jusqu’à une carte affichée par le survol ; la carte reste visible tant que le pointeur est dessus.
- Atteindre l’élément avec `Tab` déclenche aussi son survol.
- Sur un écran tactile, un appui active le survol et un second appui le désactive, tout comme un appui ailleurs. Si l’élément a aussi une action au clic, un appui exécute l’action au clic à la place.
- Le survol s’applique par-dessus ce qu’ont fait les clics : un élément masqué par un clic s’affiche tant qu’un survol l’affiche, puis est de nouveau masqué.

### Zones sensibles

Pour ajouter une zone sensible déjà configurée, ouvrez **Insérer** dans la barre d’outils et, sous **Interactif**, cliquez sur **Zone sensible**. Cela ajoute un repère rond et une carte qui s’affiche tant que le pointeur survole le repère. Double-cliquez sur le texte de la carte pour le modifier, puis faites glisser le repère et la carte où vous le souhaitez. Le cadre et le texte de la carte sont groupés : ils se déplacent ensemble.

## Afficher et masquer des éléments

**Afficher, masquer ou modifier des éléments** liste tout ce qui se trouve sur la diapositive. Réglez chaque élément sur **Afficher**, **Masquer** ou **Basculer** (au clic), ou laissez-le sur **—**. Un groupe compte pour une seule entrée, et cliquer sur un nom sélectionne l’élément correspondant. La liste d’un survol n’inclut pas l’élément lui-même.

Pour qu’un élément n’apparaisse qu’au clic ou au survol, sélectionnez-le et cochez **Masqué jusqu’à ce qu’un clic ou un survol l’affiche**, par exemple pour une réponse révélée par un bouton « Afficher la réponse ». Si rien sur la diapositive ne l’affiche, le panneau vous le signale.

Pendant la présentation, les éléments apparaissent et disparaissent en fondu, et chaque fois que vous revenez sur une diapositive, elle repart de son état initial.

## Onglets

Pour ajouter des onglets déjà configurés :

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Interactif**, ouvrez **Onglets**.
2. Cliquez sur **2 onglets**, **3 onglets** ou **4 onglets**.

Cela ajoute une rangée de boutons d’onglet au-dessus d’un panneau. Cliquer sur un onglet affiche son propre texte, avec une barre sous l’onglet, et masque le texte des autres onglets. L’onglet 1 s’affiche en premier.

- Pour renommer un onglet, sélectionnez-le et modifiez **Texte de l’étiquette** dans le panneau Propriétés.
- Double-cliquez sur le texte d’un onglet pour le modifier.
- Pour déplacer tout le composant, tracez un cadre de sélection autour. Ses parties ne sont pas groupées, car un groupe partage une seule action au clic.

## États

Un élément peut avoir des états : d’autres apparences vers lesquelles un clic ou un survol le fait passer, avec une transition fluide. Un état peut modifier la position, la taille, la rotation, l’échelle et l’opacité de l’élément, le retourner, changer le remplissage, le contour et l’étiquette d’une forme, modifier les filtres d’une image et le placer devant tout le reste. L’état d’une forme peut aussi en faire une autre forme, par exemple un cercle qui devient une étoile : le contour se transforme progressivement de l’un à l’autre.

### Enregistrer un état

1. Sélectionnez l’élément.
2. Dans **Interactions**, à côté de **États**, cliquez sur **+ État**. Une barre au-dessus de la diapositive indique que l’état est en cours d’enregistrement.
3. Déplacez, redimensionnez, faites pivoter ou changez la couleur de l’élément sur le canevas ou dans le panneau Propriétés. Ces modifications sont enregistrées dans l’état, et l’élément lui-même reste inchangé. Le cadre de l’état permet aussi de régler sa **Durée**, son accélération (**Ressort** dépasse légèrement la cible), **Retourner latéralement**, **Retourner verticalement**, **Échelle** et **Devant tout**, ainsi que, pour une forme, sa **Forme** dans cet état (sauf pour les lignes).
4. Cliquez sur **Par défaut**, cliquez sur **Terminé** ou appuyez sur `Esc` pour arrêter.

Cliquez sur le nom d’un état pour y enregistrer d’autres modifications, et sur **Par défaut** pour modifier l’élément lui-même. **État initial** définit l’état dans lequel il se trouve à chaque ouverture de sa diapositive. **Effacer les modifications** vide un état, et **Supprimer l’état** le supprime. Un élément peut avoir jusqu’à 8 états.

### Mettre des éléments dans des états

Lorsque **Au clic** ou **Au survol** est réglé sur **Afficher, masquer ou modifier des éléments**, la liste en dessous comporte une partie **États** avec chaque élément qui possède des états, y compris celui-ci. Choisissez l’état dans lequel un clic ou un survol le place, ou **Par défaut**. Un clic peut aussi **Basculer** un état (entre cet état et **Par défaut**) ou passer à l’**État suivant**. L’état appliqué par un survol est annulé à la fin du survol, comme ce que le survol affiche ou masque.

Pendant la présentation, chaque état s’applique avec sa propre durée et sa propre accélération, et le retour à **Par défaut** utilise la durée de l’état quitté. Chaque fois que vous revenez sur une diapositive, ses éléments repartent dans leur premier état. Si la réduction des animations est activée dans les paramètres système du spectateur, les états changent instantanément.

### Changer d’état étape par étape

Un élément peut aussi changer d’état à mesure que vous avancez dans la diapositive avec `→`, `Space` ou une télécommande, comme un fragment :

1. Sélectionnez l’élément, qui doit avoir au moins un état.
2. Sous **États**, cliquez sur **+ Étape**. Une ligne **À l’étape 1 → État** apparaît.
3. Réglez le numéro de l’étape et l’état atteint à cette étape, ou **Par défaut**.

Les étapes sont comptées avec les fragments de la diapositive : un élément qui change d’état à l’étape 2 le fait à la même pression que les fragments numérotés 2. Une étape sans fragment a sa propre pression. Revenir en arrière annule le changement, et revenir sur la diapositive depuis la suivante l’affiche telle qu’elle était à la fin. La **Chronologie** liste les changements d’état avec les fragments de chaque étape, marqués ◆, et un PDF comporte une page par étape, avec les éléments dans leur état à ce moment-là.

### Modèles avec états

- **Interactif ▾ → Carte à retourner** ajoute un recto et un verso qui se retournent en 3D au clic. Ils sont groupés, et cliquer sur la carte sélectionne la face visible : modifiez son texte avec **Texte de l’étiquette**. Pour modifier le verso, choisissez le nom de la carte sous **Afficher sur le canevas**, ce qui montre la diapositive après le clic sur la carte.
- **Interactif ▾ → Réponses de quiz** ajoute une question et trois réponses. Cliquer sur la première la fait passer au vert, et les autres passent au rouge.
- **Zoomer au clic**, sous **États** pour un élément qui n’en a aucun, ajoute un état **Zoomé** qui amène l’élément au centre de la diapositive, plus grand et au premier plan, ainsi qu’un clic qui le bascule.

## Frises chronologiques

Un élément frise chronologique place des événements datés le long d’une ligne.

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Frise chronologique**.
2. Sélectionnez-la et, dans le panneau de droite, réglez ses dates de **Début** et de **Fin** ainsi que l’**Espacement des graduations** (Auto, ou tous les 1, 10, 100 ou 1000 ans ; les longues périodes passent aux années entières).
3. Sous **Événements**, donnez à chacun une date, une **Étiquette** et, si vous le souhaitez, une description et une image, puis placez-le au-dessus ou en dessous de la ligne.

Pendant la présentation, cliquer sur un événement qui a une image ou une **Description détaillée (affichée à l’agrandissement)** l’ouvre en plus grand par-dessus la frise ; cliquez de nouveau pour le fermer. Les couleurs de la **Ligne**, des **Points** et du texte ainsi que la **Taille de police** se trouvent dans le même panneau.

## Modifier des diapositives contenant des éléments masqués

Sur une diapositive où des clics ou des survols affichent ou masquent des éléments ou changent des états, la barre **Afficher sur le canevas** au-dessus de la diapositive définit ce que montre le canevas :

- **À l’ouverture** : la diapositive avant tout clic ou survol (par défaut)
- Le nom d’un élément cliquable, comme **Onglet 2** : la diapositive après ce clic
- **Survol :** suivi du nom d’un élément, comme **Survol : i** : la diapositive pendant que le pointeur survole cet élément
- **Tout** : tous les éléments, ceux masqués au départ étant estompés, et chacun tel quel plutôt que dans un état

Les éléments s’affichent dans l’état où ils se trouveraient, sauf celui que vous avez sélectionné, qui s’affiche tel quel pour que vous puissiez le modifier. Sélectionner un onglet ou le repère d’une zone sensible bascule vers sa vue, ce qui vous permet de modifier le texte de chaque onglet, ou la carte d’une zone sensible, sans les autres par-dessus. Cela ne change que l’affichage dans l’éditeur et n’est pas enregistré avec la présentation.

## Où fonctionnent les actions au clic et au survol

| Où | Actions au clic et au survol |
|-------|---------------|
| Présenter | Oui |
| Exporter en HTML, Exporter en HTML hors ligne | Oui |
| Liens de partage, GitHub Pages | Oui |
| Exporter en PDF | Les liens vers des diapositives et les actions au clic renvoient à la bonne page, et les actions de page web deviennent des liens web. Chaque diapositive est imprimée telle qu’elle s’ouvre, sans survol, et chaque élément dans son premier état ; chaque étape a sa propre page. |
| Exporter en PPTX | Non |

**Aperçu de la diapositive** n’affiche que la diapositive en cours : c’est pratique pour tester l’affichage et le masquage, mais les liens vers d’autres diapositives n’y mènent nulle part.

::: tip
Pendant la présentation, la barre d’adresse indique la diapositive en cours sous la forme `#/s-…` au lieu d’un numéro. Cette adresse pointe vers la même diapositive même après une réorganisation de la présentation : vous pouvez donc la partager sans risque.
:::

Supprimer une diapositive vers laquelle pointe un lien demande d’abord une confirmation. La duplication de diapositives, l’importation de diapositives depuis une autre présentation et la création d’une présentation à partir d’un modèle conservent les liens et le fonctionnement de l’affichage et du masquage.
