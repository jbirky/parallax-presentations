---
source: 10e9e11a6e0e
---

# Feynman-Diagramme

Zeichne Feynman-Diagramme aus Vertices und Propagatorlinien, baue sie beim Präsentieren Linie für Linie auf und kopiere dasselbe Diagramm als TikZ-Feynman-Code in ein Paper.

## Diagramm erstellen

1. Öffne **Schaubilder** in der Symbolleiste und klicke auf **Feynman-Diagramm**.
2. Der Editor öffnet sich mit e⁺e⁻ → μ⁺μ⁻. Ändere es, wähle unter **Beginnen mit…** einen anderen Prozess oder wähle **Leer**.
3. Klicke auf **Einfügen**.

Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Diagramm bearbeiten…**.

## Zeichnen

In der linken Spalte findest du die Linienstile. Wähle einen aus (oder drücke seine Taste) und ziehe zwischen zwei Punkten auf der Zeichenfläche:

| Stil | Taste | Typisch für |
|---|---|---|
| Fermion | `F` | e, μ, q, t |
| Antifermion | `A` | e⁺, Antiquarks |
| Photon | `P` | γ, Z, W |
| Geladenes Boson | | W⁺, W⁻ |
| Gluon | `G` | g |
| Skalar | `S` | H, φ, π⁰ |
| Geladenes Skalar | | H⁺, π⁺, K⁺ |
| Geist | | Faddeev-Popov-Geister |
| Graviton | | Gravitonen |
| Einfach | | beliebige Linie oder Majorana-Linie |
| Doppelt | | schwere Quarks, zusammengesetzte Zustände |

- Neue Enden rasten an einem Raster aus Viertelzentimetern ein. Halte `Alt` gedrückt, um frei zu zeichnen.
- Endet das Ziehen auf einem Vertex, wird die Linie damit verbunden.
- Ziehst du aus der Mitte einer Linie heraus, wird sie an dieser Stelle geteilt. So hängst du ein Photon an eine Elektronenlinie.
- Eine zweite Linie zwischen denselben zwei Vertices biegt sich von der ersten weg, eine Schleife sind also zwei Ziehbewegungen.
- Klickst du auf eine Linie, während ein Stil gewählt ist, erhält sie diesen Stil.

Mit **Auswählen** (`V`):

- Ziehe einen Vertex, um ihn zu verschieben. Lege ihn auf einem anderen Vertex ab, um die beiden zu verschmelzen.
- Ziehe eine Linie, um sie samt ihren Enden zu verschieben.
- Eine ausgewählte Linie hat in der Mitte einen runden Griff. Ziehe daran, um die Linie zu einem Bogen zu biegen; sie rastet gerade und als Halbkreis ein. Bei einer Schleife drehst du die Schleife damit und änderst ihre Größe.
- `Delete` entfernt die Auswahl. `Ctrl+Z` und `Ctrl+Shift+Z` machen rückgängig und wiederholen.

**Spiegeln** spiegelt das Diagramm von links nach rechts und kehrt damit die Zeit um. **Drehen** dreht es um eine Vierteldrehung, von einem s-Kanal-Bild zu einem t-Kanal-Bild. **Einpassen** passt die Ansicht an das Diagramm an.

## Linien und Vertices

Wähle eine Linie aus, um ihren Stil zu ändern, sie umzukehren (das dreht ihren Pfeil um), sie gerade zu machen, ihr eine Beschriftung und einen Impulspfeil zu geben, sie einzufärben oder den Schritt zu wählen, in dem sie erscheint. Beschriftungen sind TeX, etwa `e^-`, `\gamma` oder `\bar{\nu}_e`, und die Chips unter jedem Feld fügen die üblichen ein.

Wähle einen Vertex aus, um ihm einen Stil zu geben (ein Punkt, ein Blob für einen Schleifen- oder effektiven Vertex, ein durchkreuzter Punkt für einen Counterterm, ein leerer Punkt oder ein Quadrat), eine Beschriftung und seine Position, oder um eine Schleife von ihm zu sich selbst hinzuzufügen. **Auto** zeichnet einen Punkt, wo drei oder mehr Linien zusammentreffen, und sonst nichts.

Ist nichts ausgewählt, prüft der rechte Bereich das Diagramm: Er kreist jeden Vertex ein, durch den die Fermionpfeile nicht durchfließen, also mit genauso vielen Pfeilen hinein wie hinaus. Meist bedeutet das, dass eine Linie umgekehrt ist. Einen effektiven Vertex kannst du so lassen.

## Beim Präsentieren aufbauen

Jede Linie hat einen Schritt, in dem sie erscheint. Linien mit **Von Anfang an** sind sichtbar, sobald die Folie geöffnet wird; eine Linie in Schritt 1 wird beim ersten Druck auf → eingezeichnet, und so weiter. Ein Vertex erscheint mit seiner ersten Linie, außer du gibst ihm einen eigenen Schritt.

- **Nach Zeit nummerieren** vergibt die Schritte der Linien von links nach rechts.
- Jeder Schritt kann eine Bildunterschrift haben, die ab diesem Schritt bis zur nächsten Bildunterschrift unter dem Diagramm steht.
- **Erster Schritt bei Folienschritt** stimmt die Schritte des Diagramms mit den anderen Fragmenten der Folie ab. Bei 2 kommt der erste Schritt des Diagramms beim zweiten Schritt der Folie.
- **Frühere Schritte abblenden** dimmt, was schon gezeichnet ist, damit die neuen Linien hervorstechen.
- **Aufbau-Vorschau** im Editor geht das Diagramm so Schritt für Schritt durch wie die Folie.

Die Zeichenfläche zeigt immer das ganze Diagramm mit seiner letzten Bildunterschrift. Ein gedrucktes PDF hat für jeden Schritt eine Seite.

## TikZ-Feynman

**TikZ-Feynman kopieren** (im Editor und im rechten Bereich) kopiert das Diagramm als TikZ-Feynman-Code, mit jedem Vertex an seiner Position. Es lässt sich also mit pdfLaTeX kompilieren und braucht kein LuaLaTeX-Layout:

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

Gebogene Linien sind in Parallax Kreisbögen. TikZ zeichnet `bend left` als Kurve, die einem Bogen nahekommt, aber nicht genau gleich ist. Eine gebogene Linie, die kein Halbkreis ist, kann in LaTeX deshalb leicht anders aussehen.

Der PowerPoint-Export zeichnet das Diagramm als Bild, mit den Beschriftungen als einfachem Text statt KaTeX.
