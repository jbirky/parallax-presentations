---
source: 03e02a2c45c3
---

# Dia's vanuit LaTeX Beamer

Haal een Beamer-presentatie naar Parallax, of schrijf frames in Beamer en krijg er dia's voor terug. Elk frame wordt dia's die je bewerkt zoals alle andere: tekstvakken met formules, lijsten, figuren, tabellen, code en TikZ, met `\pause` als stappen waar je doorheen klikt.

## Dia's aan een presentatie toevoegen

1. Kies **Bestand › Importeren › LaTeX Beamer…**.
2. Typ of plak links Beamer-broncode: een heel document of alleen een paar frames. De dia's verschijnen rechts terwijl je typt. **Beginnen met een voorbeeld** vult een korte presentatie in om uit te proberen.
3. Klik op een frame om het weg te laten, of kies **Niets selecteren** en kies de frames die je wilt.
4. Klik op **Dia's toevoegen**. Ze komen na de dia waarop je staat.

## Een nieuwe presentatie beginnen

Klik op het dashboard op **Vanuit Beamer**. Het is hetzelfde venster; **Presentatie maken** maakt een presentatie met de naam uit `\title` van de presentatie en de verhouding uit `aspectratio` (wijzig die onder **Grootte**).

## Een heel project

Sleep het hoofdbestand `.tex` naar het venster, of de `.zip` van het project zoals Overleaf die downloadt (**Menu → Download → Source**), of klik op **Bestanden kiezen**. Daarmee komen mee:

- de figuren die `\includegraphics` noemt, gezocht zoals LaTeX zoekt, ook in de mappen van `\graphicspath`. PDF-figuren worden als afbeeldingen weergegeven. Ze worden geüpload wanneer je de dia's toevoegt.
- de bestanden die `\input` en `\include` binnenhalen.
- de `.bib`-bestanden. De bronnen die de dia's citeren, komen in de bibliografie en de dia met bronnen wordt voor je gemaakt. Een bron die de presentatie al heeft, wordt geciteerd zoals hij is.

Je kunt later meer bestanden toevoegen, zoals figuren die de eerste keer ontbraken.

## Wat er meekomt

| Beamer | In Parallax |
|---|---|
| Frames, `\frametitle`, `\framesubtitle` | Een dia, met de titel in een tekstvak dat het overzicht leest |
| `\titlepage` | Een titeldia uit `\title`, `\subtitle`, `\author`, `\institute` en `\date` |
| `itemize`, `enumerate`, `description` | Lijsten, genest zoals ze waren |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Formules in de tekst, weergegeven door KaTeX |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Uitgeschreven waar ze worden gebruikt |
| `block`, `alertblock`, `exampleblock`, `theorem` en dergelijke | Een gekleurd vak met de titel |
| `columns`, `minipage`'s naast elkaar | Naast elkaar, op hun breedte |
| `figure`, `\includegraphics`, `\caption` | Afbeeldingen, op de grootte die de broncode aangeeft |
| `tabular` | Een tabel; een tabel met formules erin blijft LaTeX |
| `tikzpicture` | Een LaTeX-element, weergegeven door TikZJax met de `\usetikzlibrary` uit de preambule |
| `verbatim`, `lstlisting`, `minted` | Code, in de eigen taal |
| `\cite` en verwante opdrachten | Citaten |
| `\footnote` | Kleine tekst onderaan de dia |
| `\note` | Sprekersnotities |
| `\section`, `\subsection` | Secties, en de dia die elk `\AtBeginSection`-frame maakt |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, groottes | Hetzelfde, in de tekst |

Tekst houdt de grootte die hij op het frame had, en een frame met te veel erop wordt verkleind tot het past.

## Stappen

Kies onder **Stappen** hoe `\pause` en overlay-specificaties zoals `<2->` worden overgenomen:

- **Elke dia opbouwen**: onderdelen verschijnen stap voor stap, als fragmenten. Een frame waarvan onderdelen ook weer verdwijnen (`\only`, `\alt`, `<1-2>`), wordt in plaats daarvan één dia per stap, zoals Beamer pagina's maakt.
- **Eén dia per stap**: elk frame met stappen wordt één dia per stap.
- **Alleen de laatste stap**: elk frame zoals de laatste stap het toont.

## Uiterlijk

**Licht** is dat van Beamer: een witte dia met titels en opsommingstekens in het blauw van Beamer, of in de eigen kleuren van de broncode uit `\setbeamercolor{structure}`. **Donker** past bij de donkere dia's van Parallax. Bij toevoegen aan een presentatie wordt eerst het uiterlijk gekozen dat past bij de dia waarop je staat.

## Wat er niet meekomt

Alles wat het venster niet kan overnemen, staat boven de dia's vermeld, met de frames waarin het voorkomt.

- De thema's van Beamer: hun kopregels, voetregels en navigatie. Alleen hun kleuren komen mee.
- `\ref` en `\eqref`, die als „?” worden weergegeven.
- EPS-figuren: zet ze eerst om naar PDF of PNG.
- Opdrachten uit pakketten die Parallax niet kent, behouden hun tekst en worden in de lijst genoemd.
- Figuren die niet bij de bestanden zitten, worden weergegeven als vakken met hun naam. Sleep ze erin om ze te vullen.
