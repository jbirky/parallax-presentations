---
source: 03e02a2c45c3
---

# Diapositives depuis LaTeX Beamer

Importez un exposé Beamer dans Parallax, ou écrivez des frames en Beamer pour obtenir des diapositives. Chaque frame devient des diapositives que vous modifiez comme les autres : zones de texte avec maths, listes, figures, tableaux, code et TikZ, et les `\pause` deviennent des étapes que l’on fait défiler au clic.

## Ajouter des diapositives à une présentation

1. Choisissez **Fichier › Importer › LaTeX Beamer…**.
2. Saisissez ou collez du code Beamer à gauche : un document entier, ou seulement quelques frames. Les diapositives apparaissent à droite au fil de la saisie. **Partir d’un exemple** insère un court exposé pour essayer.
3. Cliquez sur une frame pour l’écarter, ou sur **Ne rien sélectionner** puis choisissez celles que vous voulez.
4. Cliquez sur **Ajouter les diapositives**. Elles s’insèrent après la diapositive en cours.

## Créer une nouvelle présentation

Dans le tableau de bord, cliquez sur **Depuis Beamer**. C’est la même fenêtre ; **Créer la présentation** crée une présentation nommée d’après le `\title` de l’exposé, au format de son `aspectratio` (modifiable sous **Taille**).

## Un projet entier

Déposez le `.tex` principal sur la fenêtre, ou le `.zip` du projet tel qu’Overleaf le télécharge (**Menu → Download → Source**), ou cliquez sur **Choisir des fichiers**. Sont alors repris :

- les figures nommées par `\includegraphics`, recherchées comme le fait LaTeX, y compris dans les dossiers de `\graphicspath`. Les figures PDF sont rendues en images. Elles sont importées au moment où vous ajoutez les diapositives.
- les fichiers inclus par `\input` et `\include`.
- les fichiers `.bib`. Les références citées dans les diapositives rejoignent la bibliographie, et la diapositive des références est créée pour vous. Une référence déjà présente dans la présentation est citée telle quelle.

Vous pouvez déposer d’autres fichiers ensuite, par exemple des figures absentes du premier dépôt.

## Ce qui est repris

| Beamer | Dans Parallax |
|---|---|
| Frames, `\frametitle`, `\framesubtitle` | Une diapositive, avec son titre dans une zone de texte lue par le plan |
| `\titlepage` | Une diapositive de titre à partir de `\title`, `\subtitle`, `\author`, `\institute` et `\date` |
| `itemize`, `enumerate`, `description` | Des listes, imbriquées comme à l’origine |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Des maths dans le texte, rendues par KaTeX |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Développés là où ils sont utilisés |
| `block`, `alertblock`, `exampleblock`, `theorem` et similaires | Un encadré teinté avec son titre |
| `columns`, `minipage` côte à côte | Côte à côte, à leurs largeurs |
| `figure`, `\includegraphics`, `\caption` | Des images, dimensionnées comme le demande la source |
| `tabular` | Un tableau ; s’il contient des maths, il reste en LaTeX |
| `tikzpicture` | Un élément LaTeX, rendu par TikZJax avec les `\usetikzlibrary` du préambule |
| `verbatim`, `lstlisting`, `minted` | Du code, dans son langage |
| `\cite` et ses variantes | Des citations |
| `\footnote` | Un petit texte en bas de la diapositive |
| `\note` | Des notes de l’orateur |
| `\section`, `\subsection` | Des sections, et la diapositive que crée chaque frame `\AtBeginSection` |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, tailles | Les mêmes, dans le texte |

Le texte garde la taille qu’il avait sur la frame, et une frame trop chargée est réduite jusqu’à ce que tout tienne.

## Étapes

Choisissez sous **Étapes** comment sont repris `\pause` et les spécifications d’overlay comme `<2->` :

- **Construire chaque diapositive** : les éléments apparaissent une étape à la fois, sous forme de fragments. Une frame dont certains éléments disparaissent aussi (`\only`, `\alt`, `<1-2>`) devient plutôt une diapositive par étape, comme Beamer produit des pages.
- **Une diapositive par étape** : chaque frame comportant des étapes devient une diapositive par étape.
- **Dernière étape uniquement** : chaque frame telle qu’elle apparaît à sa dernière étape.

## Apparence

**Clair** reprend le style de Beamer : une diapositive blanche avec titres et puces dans son bleu, ou dans les couleurs de la source définies par `\setbeamercolor{structure}`. **Sombre** convient aux diapositives sombres de Parallax. Lors d’un ajout à une présentation, le choix initial est celui qui convient à la diapositive en cours.

## Ce qui n’est pas repris

Tout ce que la fenêtre ne peut pas reprendre est listé au-dessus des diapositives, avec les frames concernées.

- Les thèmes Beamer : leurs en-têtes, pieds de page et navigation. Seules leurs couleurs sont reprises.
- `\ref` et `\eqref`, qui s’affichent en « ? ».
- Les figures EPS : convertissez-les d’abord en PDF ou PNG.
- Les commandes de paquets que Parallax ne connaît pas gardent leur texte et sont signalées dans la liste.
- Les figures absentes des fichiers s’affichent comme des cadres portant leur nom. Déposez-les pour les compléter.
