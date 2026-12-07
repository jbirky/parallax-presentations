---
source: 1c7a4f39fbe1
---

# Citations et bibliographie

Parallax intègre un gestionnaire de citations. Il permet d’importer des références depuis des fichiers BibTeX ou votre bibliothèque Zotero, d’insérer des marqueurs de citation dans le texte, de remplir automatiquement les citations des images et des molécules, et de générer une diapositive de références à la fin de votre présentation.

## Ouvrir le gestionnaire de bibliographie

Choisissez **Outils › Citations et bibliographie…** pour ouvrir la bibliographie. Vous pouvez aussi l’ouvrir depuis le bouton **Paramètres** en haut à droite (les paramètres de la présentation), avec **Gérer la bibliographie**.

La fenêtre comporte trois onglets :

- **Bibliothèque** : rechercher, consulter, réordonner et citer vos références importées
- **Importer BibTeX** : coller ou importer un fichier `.bib`
- **Zotero** : se connecter à votre bibliothèque Zotero et importer des éléments

## Importer des références

### Depuis un fichier BibTeX

1. Ouvrez la fenêtre de bibliographie et allez dans l’onglet **Importer BibTeX**.
2. Cliquez sur **Importer un fichier .bib** pour choisir un fichier, ou collez directement des entrées BibTeX dans la zone de texte.
3. Cliquez sur **Importer les entrées**. Les articles déjà présents dans votre bibliothèque sont ignorés, et l’onglet Bibliothèque liste ceux qui l’ont été (voir [Doublons](#duplicates)).

Les types d’entrées BibTeX standard sont pris en charge : `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc`, et d’autres.

### Depuis Zotero

1. Ouvrez la fenêtre de bibliographie et allez dans l’onglet **Zotero**.
2. Saisissez votre **identifiant utilisateur numérique** (User ID) et votre **clé d’API** (API Key). Vous les trouverez tous deux sur [zotero.org/settings/keys](https://www.zotero.org/settings/keys). L’identifiant utilisateur est le nombre affiché en haut de cette page (et non votre nom d’utilisateur).
3. Cliquez sur **Se connecter à Zotero**. Vos collections et vos éléments se chargent.
4. Parcourez votre bibliothèque ou recherchez-y par titre, auteur ou année. Utilisez la liste déroulante des collections pour filtrer par dossier.
5. Cliquez sur **Importer** à côté d’un élément, ou sur **Tout importer** pour ajouter tout ce qui figure sur la page affichée.

::: tip
Les éléments Zotero déjà présents dans votre bibliographie portent la mention « Ajouté », pour éviter d’importer des doublons par erreur. Un élément porte la mention « Dans la bibliothèque » quand le même article a été ajouté autrement, par exemple depuis un fichier .bib sous une autre clé ; survolez-le pour voir à quelle entrée il correspond.
:::

### Doublons

Un article importé deux fois, par exemple une fois depuis un fichier .bib et une fois depuis Zotero, apparaîtrait deux fois sur la diapositive de références, car les deux copies ont des clés de citation différentes. Parallax compare donc les articles, et pas seulement les clés : deux entrées désignent le même article si elles ont le même DOI ou, quand l’une d’elles n’a pas de DOI, le même titre et la même année. La casse, les accolades, la ponctuation et les accents des titres ne comptent pas. Deux entrées dont les DOI diffèrent restent toujours distinctes : une prépublication et sa version publiée peuvent donc figurer toutes les deux.

L’import ignore toute entrée déjà présente dans la bibliothèque selon ces critères. Les copies déjà présentes dans une bibliothèque sont signalées dans l’onglet Bibliothèque, avec **doublon de** et la clé de la première copie. Retirez la copie que vos diapositives ne citent pas, celle qui affiche un tiret au lieu d’un numéro ; si les deux sont citées, retirez celle qui est signalée et citez l’autre à sa place.

## Styles de citation

Choisissez entre deux styles dans l’onglet **Paramètres** de la fenêtre de bibliographie :

| Style | Exemple | Description |
|---|---|---|
| Numéroté | [1], [2], [3] | Numéros issus de l’index des citations (voir [Paramètres](#settings)) |
| Auteur-année | (Smith, 2020) | Nom du premier auteur et année |

## Insérer des citations dans le texte

1. Cliquez dans un **élément de texte** de votre diapositive pour activer le curseur.
2. Ouvrez la bibliographie (**Outils › Citations et bibliographie…**).
3. Dans l’onglet **Bibliothèque**, cliquez sur le bouton **Citer** à côté de la référence à insérer.
4. Un marqueur de citation mis en forme (par ex. `[1]` ou `(Smith et al., 2020)`) est inséré à la position du curseur. Il forme un seul bloc, comme une équation : il se déplace et se supprime d’un seul tenant, et il garde en mémoire l’entrée qu’il cite.

::: warning
Vous devez être en train de modifier un élément de texte avant d’ouvrir la fenêtre. Sans curseur de texte actif, le bouton Citer n’a nulle part où insérer le marqueur.
:::

## Citations des images et des molécules

Quand vous sélectionnez une image ou une molécule, le panneau de droite affiche une section **Citation** avec les champs Texte et Lien. Ces champs sont reliés à votre bibliographie :

1. Sélectionnez une image ou une molécule sur le canevas.
2. Dans le panneau de droite, repérez la section **Citation**.
3. Commencez à saisir un nom d’auteur, un titre, une année ou une clé BibTeX dans le champ **Texte**.
4. Une liste déroulante affiche les entrées correspondantes de la bibliographie. Cliquez sur l’une d’elles pour la choisir.
5. Le champ de texte se remplit avec l’auteur et l’année (par ex. « Smith et al. (2020) »), et le champ de lien avec l’URL DOI de l’article.
6. Si aucune entrée ne correspond, vous pouvez saisir librement le texte de votre choix.

Une légende créée à partir d’une entrée continue de citer cette entrée même après modification de son texte. Sous les champs, **Cite …** indique laquelle ; cliquez sur **×** à cet endroit pour ne plus la citer. Vider le champ Texte la retire aussi.

Une molécule issue de PubChem peut plutôt récupérer sa propre citation : voir [Citer PubChem](/tutorials/molecules#citing-pubchem).

Le mode d’affichage de la citation peut être **Barre de légende** (sous l’image) ou **Référence latérale** (texte vertical sur le bord droit de la diapositive).

## Diapositive de références

Dès que vos diapositives citent au moins une entrée, une diapositive **Références** est générée automatiquement à la fin de votre présentation. Vous n’avez pas à la créer ni à la tenir à jour vous-même.

La diapositive de références comprend :

- Des entrées numérotées avec auteur, année, titre, revue ou lieu de publication, volume et pages
- Des liens DOI cliquables quand ils existent, sinon un lien vers l’URL de l’entrée, nommé d’après son site (pour une fiche PubChem, `pubchem.ncbi.nlm.nih.gov`)
- Une mise en page automatique sur deux colonnes au-delà de 8 références

Seules les entrées réellement citées sont indexées. Une entrée présente dans la bibliothèque
mais non citée ne reçoit pas de numéro et n’apparaît pas sur la diapositive : l’onglet Bibliothèque affiche
un tiret au lieu d’un numéro, et l’en-tête indique combien de vos entrées
sont citées.

Elle apparaît en dernière diapositive partout où la présentation apparaît : en mode présentation, dans les liens de partage
et la visionneuse en direct, dans un export HTML et un export PDF. Dans l’éditeur, elle figure en dernier dans
le panneau des diapositives, marquée **REF** ; sélectionnez-la pour en voir un aperçu, marqué
**Généré automatiquement**. Elle n’est pas modifiable : pour changer son contenu, modifiez votre
bibliographie, pas la diapositive. Le seul export qui l’omet est PowerPoint,
qui ne permet pas de conserver une liste de références mise en forme et cliquable.

## Paramètres

L’onglet **Paramètres** de la fenêtre de bibliographie regroupe les deux choix qui déterminent
la numérotation des citations.

**Style de citation** : numéros du type `[1]`, ou `(Auteur, Année)`.

**Ordre de l’index** : la façon dont les numéros sont attribués.

| Ordre | Numérotation |
|-------|-----------|
| Ordre de présentation | Selon la première apparition des citations : diapositive par diapositive, puis de haut en bas et de gauche à droite dans une diapositive |
| Ordre alphabétique | Par nom du premier auteur, puis année, puis titre |

Sous ces deux paramètres, l’onglet affiche l’index lui-même, c’est-à-dire chaque entrée citée avec
le numéro qu’elle porte actuellement, pour voir immédiatement l’effet d’un changement.

L’ordre des entrées dans l’onglet **Bibliothèque** n’influe plus sur la numérotation ;
il sert seulement à organiser votre bibliothèque.

### Comment les marqueurs restent synchronisés

Un marqueur de citation inséré avec **Citer** garde en mémoire *l’entrée* qu’il désigne, et pas
seulement le numéro affiché au moment de l’insertion. Changez le style ou l’ordre, et tous
les marqueurs suivent, sur le canevas comme dans chaque export.

Les marqueurs créés auparavant, ainsi que tout `[1]` saisi à la main, ne portent qu’un
numéro. L’onglet Paramètres les détecte et propose **Lier et renuméroter les marqueurs**,
qui rattache chacun d’eux à l’entrée que son numéro désignait dans la bibliothèque et
l’intègre à l’index.

## Gérer votre bibliographie

Dans l’onglet **Bibliothèque** de la fenêtre de bibliographie :

- **Rechercher** avec le champ au-dessus de la liste : la recherche porte sur le titre, les auteurs, l’année, la revue et la clé de citation, et chaque mot saisi doit figurer quelque part dans l’entrée, dans n’importe quel ordre (`brown 2016` trouve Brown et al. 2016). Les accents ne comptent pas : `schrodinger` trouve Schrödinger. Appuyez sur Esc pour effacer la recherche. Les flèches sont désactivées pendant une recherche, car les voisines d’une entrée peuvent être masquées.
- **Réordonner** les entrées avec les flèches haut/bas. Cela ordonne la bibliothèque elle-même ; la numérotation suit l’ordre de l’index défini dans **Paramètres**.
- **Retirer** une entrée en cliquant sur le bouton X. Si vos diapositives la citent, elle disparaît de l’index et de la diapositive de références, et ses marqueurs conservent le dernier libellé affiché : citez donc une autre entrée à leur place. Le numéro à côté de chaque entrée indique si elle est citée : un tiret signifie qu’elle ne l’est pas.
- **Citer** une entrée en cliquant sur le bouton Citer (pendant la modification d’un élément de texte).

Les modifications sont enregistrées automatiquement avec votre présentation.
