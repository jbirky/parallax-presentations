---
source: 03e02a2c45c3
---

# Folien aus LaTeX Beamer

Hol einen Beamer-Vortrag in Parallax oder schreib Frames in Beamer und erhalte Folien. Jeder Frame wird zu Folien, die du wie alle anderen bearbeitest: Textfelder mit Mathe, Listen, Abbildungen, Tabellen, Code und TikZ, dazu `\pause` als Schritte, durch die du dich klickst.

## Folien zu einer Präsentation hinzufügen

1. Wähle **Datei › Importieren › LaTeX Beamer…**.
2. Tipp oder füg links Beamer-Quelltext ein: ein ganzes Dokument oder nur einige Frames. Die Folien erscheinen rechts, während du tippst. **Mit einem Beispiel beginnen** fügt einen kurzen Vortrag zum Ausprobieren ein.
3. Klick auf einen Frame, um ihn auszulassen, oder wähle **Keine auswählen** und such dir die gewünschten aus.
4. Klick auf **Folien hinzufügen**. Sie werden nach der aktuellen Folie eingefügt.

## Eine neue Präsentation beginnen

Klick im Dashboard auf **Aus Beamer**. Es ist dasselbe Fenster; **Präsentation erstellen** legt eine Präsentation an, die nach dem `\title` des Vortrags benannt ist und das Format seines `aspectratio` hat (änderbar unter **Größe**).

## Ein ganzes Projekt

Zieh die Haupt-`.tex` in das Fenster oder die `.zip` des Projekts, wie Overleaf sie herunterlädt (**Menu → Download → Source**), oder klick auf **Dateien auswählen**. Damit kommen mit:

- die Abbildungen, die `\includegraphics` nennt, gesucht wie LaTeX sucht, auch in den Ordnern aus `\graphicspath`. PDF-Abbildungen werden als Bilder dargestellt. Sie werden hochgeladen, wenn du die Folien hinzufügst.
- die Dateien, die `\input` und `\include` einbinden.
- die `.bib`-Dateien. Die Quellen, die die Folien zitieren, kommen ins Literaturverzeichnis, und die Folie mit den Quellen wird für dich erstellt. Eine Quelle, die die Präsentation schon hat, wird so zitiert, wie sie ist.

Du kannst später weitere Dateien hineinziehen, etwa Abbildungen, die beim ersten Mal fehlten.

## Was übernommen wird

| Beamer | In Parallax |
|---|---|
| Frames, `\frametitle`, `\framesubtitle` | Eine Folie, ihr Titel in einem Textfeld, das die Gliederung liest |
| `\titlepage` | Eine Titelfolie aus `\title`, `\subtitle`, `\author`, `\institute` und `\date` |
| `itemize`, `enumerate`, `description` | Listen, verschachtelt wie im Original |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Mathe im Text, dargestellt mit KaTeX |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Dort aufgelöst, wo sie verwendet werden |
| `block`, `alertblock`, `exampleblock`, `theorem` und Ähnliche | Ein getönter Kasten mit seinem Titel |
| `columns`, nebeneinanderliegende `minipage`s | Nebeneinander, in ihren Breiten |
| `figure`, `\includegraphics`, `\caption` | Bilder, in der Größe, die der Quelltext vorgibt |
| `tabular` | Eine Tabelle; eine mit Mathe darin bleibt LaTeX |
| `tikzpicture` | Ein LaTeX-Element, dargestellt mit TikZJax und den `\usetikzlibrary` aus der Präambel |
| `verbatim`, `lstlisting`, `minted` | Code, in seiner Sprache |
| `\cite` und Verwandte | Zitate |
| `\footnote` | Kleiner Text unten auf der Folie |
| `\note` | Sprechernotizen |
| `\section`, `\subsection` | Abschnitte und die Folie, die jeder `\AtBeginSection`-Frame erzeugt |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, Größen | Dasselbe, im Text |

Text hat die Größe, die er auf dem Frame hatte, und ein zu voller Frame wird verkleinert, bis er passt.

## Schritte

Unter **Schritte** wählst du, wie `\pause` und Overlay-Angaben wie `<2->` übernommen werden:

- **Jede Folie aufbauen**: Teile erscheinen Schritt für Schritt als Fragmente. Ein Frame, dessen Teile auch wieder verschwinden (`\only`, `\alt`, `<1-2>`), wird stattdessen zu einer Folie pro Schritt, so wie Beamer Seiten erzeugt.
- **Eine Folie pro Schritt**: Jeder Frame mit Schritten wird zu einer Folie pro Schritt.
- **Nur letzter Schritt**: Jeder Frame so, wie ihn sein letzter Schritt zeigt.

## Aussehen

**Hell** ist das Aussehen von Beamer: eine weiße Folie mit Titeln und Aufzählungszeichen in seinem Blau oder in den eigenen Farben des Quelltexts aus `\setbeamercolor{structure}`. **Dunkel** passt zu den dunklen Folien von Parallax. Beim Hinzufügen zu einer Präsentation ist zuerst das gewählt, das zur aktuellen Folie passt.

## Was nicht übernommen wird

Alles, was das Fenster nicht übernehmen kann, steht über den Folien, zusammen mit den Frames, in denen es vorkommt.

- Die Themes von Beamer: ihre Kopf- und Fußzeilen und ihre Navigation. Nur ihre Farben werden übernommen.
- `\ref` und `\eqref`, die als „?“ erscheinen.
- EPS-Abbildungen: Wandle sie zuerst in PDF oder PNG um.
- Befehle aus Paketen, die Parallax nicht kennt, behalten ihren Text und werden in der Liste genannt.
- Abbildungen, die nicht unter den Dateien sind, erscheinen als Kästen mit ihren Namen. Zieh sie hinein, um sie zu füllen.
