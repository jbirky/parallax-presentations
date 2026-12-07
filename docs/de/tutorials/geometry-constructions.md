---
source: 35cf438487b9
---

# Geometrische Konstruktionen

Baue eine Konstruktion mit Zirkel und Lineal aus Punkten, Geraden und Kreisen, die jeweils aus den vorherigen entstehen. Ziehst du einen Punkt, folgt alles, was daraus konstruiert wurde, sodass ein Satz gilt, während sich die Figur bewegt. Beim Präsentieren kann sich die Konstruktion Zeile für Zeile selbst zeichnen, jede Zeile mit einer Beschriftung, und alle, die eine geteilte Präsentation ansehen, können die Punkte ebenfalls ziehen. Jede Konstruktion lässt sich als tkz-euclide für LaTeX kopieren.

## Konstruktion erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Geometrie**.
2. Der Editor öffnet sich mit Euklids erstem Satz: einem gleichseitigen Dreieck über einer Strecke. Ändere ihn oder wähle unter **Ausgehend von…** einen anderen: die Mittelsenkrechte mit dem Zirkel, den Umkreis, den Inkreis, die Euler-Gerade, den Satz des Thales, den Umfangswinkelsatz, Tangenten von einem Punkt oder eine leere Figur.
3. Klicke auf **Einfügen**.

Um sie später zu ändern, doppelklicke auf die Figur oder wähle sie aus und klicke im rechten Bereich auf **Geometrie bearbeiten…**.

## Mit den Werkzeugen zeichnen

Wähle links ein Werkzeug und klicke dann auf die Figur. Jedes Werkzeug nimmt seine Klicks der Reihe nach entgegen, und die Zeile oben sagt dir, was du als Nächstes anklicken musst. Wo du klickst, bestimmt den Punkt:

- Auf einem Punkt wird dieser Punkt verwendet.
- Wo sich zwei Geraden oder Kreise schneiden, entsteht ihr Schnittpunkt.
- Auf einer Geraden oder einem Kreis entsteht ein Punkt, der darauf bleibt.
- Überall sonst entsteht ein freier Punkt.

Solange ein Werkzeug auf seinen letzten Klick wartet, folgt dem Zeiger eine blasse Vorschau. **Esc** startet das Werkzeug neu.

| Werkzeug | Klick |
|---|---|
| **Bewegen** | Einen Punkt ziehen. Blaue Punkte sind frei, grüne gleiten entlang der Geraden oder des Kreises, auf dem sie liegen. Ziehe auf einer leeren Fläche zum Verschieben und scrolle zum Zoomen. |
| **Punkt** | Irgendwo |
| **Schnittpunkt** | Zwei Geraden oder Kreise, den zweiten nahe dem gewünschten Schnittpunkt |
| **Mittelpunkt** | Zwei Punkte |
| **Strecke**, **Gerade**, **Strahl** | Zwei Punkte (beim Strahl zuerst den Anfang) |
| **Senkrechte**, **Parallele** | Eine Gerade, dann den Punkt, durch den die neue Gerade geht |
| **Mittelsenkrechte** | Zwei Punkte |
| **Winkelhalbierende**, **Winkel** | Einen Punkt auf einem Schenkel, den Scheitel, einen Punkt auf dem anderen Schenkel |
| **Kreis** | Den Mittelpunkt, dann einen Punkt, durch den er geht |
| **Kreis durch 3 Punkte** | Drei Punkte |
| **Vieleck** | Die Ecken, dann noch einmal die erste |
| **Abstand** | Zwei Punkte |
| **Löschen** | Etwas, das gelöscht werden soll, zusammen mit allem, was daraus konstruiert wurde |

Die übrigen Punkte entstehen aus Punkten davor und bewegen sich daher nur, wenn diese sich bewegen. Winkel werden in Grad angezeigt, ein rechter Winkel mit einem Quadrat. **Rückgängig**, **Wiederholen** (Ctrl+Z, Ctrl+Shift+Z) und **Einpassen**, das die Figur ins Bild rückt, findest du oben.

## Die Konstruktion

Der Tab **Konstruktion** listet jedes Objekt der Reihe nach in Worten auf: „C ist der Schnittpunkt von c und d“. Klicke auf eines, um es auszuwählen, und lege dann seine Farbe, seine Beschriftung fest, ob es eine **Hilfslinie** ist (dünn und gestrichelt gezeichnet wie Zirkelbögen) und ob es **Ausgeblendet** ist. **Delete** oder **Backspace** löscht das ausgewählte Objekt. Ein Objekt, das in der aktuellen Figur nicht existieren kann, etwa eine Tangente von einem Punkt innerhalb ihres Kreises, wird durchgestrichen und erst gezeichnet, wenn es wieder existieren kann.

## Das Skript

Der Tab **Skript** zeigt dieselbe Konstruktion als Text, ein Objekt pro Zeile, mit den englischen Befehlsnamen von GeoGebra. Bearbeite es und klicke auf **Anwenden**:

```
A = Point(-2, -1.5)
B = Point(2, -1.5)
s = Segment(A, B)
c = Circle(A, B) {construction}
d = Circle(B, A) {construction}
C = Intersect(c, d, 0)
t = Polygon(A, B, C)
α = Angle(B, A, C)
```

| Befehl | Erzeugt |
|---|---|
| `Point(x, y)` | Einen freien Punkt |
| `PointOn(c, t)` | Einen Punkt auf einer Geraden oder einem Kreis: auf einem Kreis ist `t` sein Winkel im Bogenmaß, auf einer Geraden ist 0 der erste Punkt und 1 der zweite |
| `Intersect(a, b, n)` | Den Schnittpunkt zweier Geraden oder Kreise; `n` (0 oder 1) wählt einen von zwei Schnittpunkten |
| `Midpoint(A, B)` | Den Mittelpunkt |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Eine Strecke, eine Gerade, einen Strahl von A durch B |
| `Circle(O, A)` | Den Kreis um O durch A |
| `Circle(A, B, C)` | Den Kreis durch drei Punkte |
| `Perpendicular(P, l)`, `Parallel(P, l)` | Die Gerade durch P senkrecht oder parallel zu `l`; `Perpendicular(P, A, B)` verwendet die Gerade AB |
| `PerpendicularBisector(A, B)` | Die Mittelsenkrechte |
| `AngleBisector(A, B, C)` | Die Winkelhalbierende des Winkels bei B |
| `Polygon(A, B, C, …)` | Ein gefülltes Vieleck |
| `Angle(A, B, C)` | Den Winkel bei B in Grad |
| `Distance(A, B)` | Den Abstand, neben die Strecke geschrieben |

Ein Name beginnt mit einem Buchstaben, auch einem griechischen, gefolgt von Buchstaben, Ziffern, `_` oder `'`. Namen wie `P1` und `M_a` werden als P₁ und Mₐ beschriftet. Nach einer Zeile, in geschweiften Klammern:

- `{construction}` zeichnet es als Hilfslinie.
- `{hidden}` zeichnet es nicht, was daraus konstruiert wurde, aber schon.
- `{dashed}` zeichnet es gestrichelt.
- `{color=red}`: red, blue, green, yellow oder purple, abgestimmt auf die Farben der Figur, oder eine Hex-Farbe wie `#e07000`.
- `{label=P'}` beschriftet es in TeX; `{label}` beschriftet eine Gerade oder einen Kreis mit ihrem Namen; `{label=none}` lässt einen Punkt unbeschriftet.

Kombiniere sie mit Kommas: `{construction, color=blue}`. Lässt sich eine Zeile nicht lesen, sagt der Editor, welche und warum, und Anwenden wartet, bis sie lesbar ist.

## Schritt für Schritt aufbauen

Im Tab **Schritte** zeigt jeder Schritt die Konstruktion bis zu einem ihrer Objekte, und was neu ist, zeichnet sich selbst: Linien ziehen sich von einem Ende zum anderen, Kreise schwingen herum wie ein Zirkel, und Punkte und Beschriftungen werden eingeblendet.

- **Ein Schritt pro Zeile** erstellt einen Schritt für jedes Objekt nach den Punkten, mit denen die Figur beginnt. Eine Vorlage beginnt so.
- **Vor dem ersten sichtbar** legt fest, wie viele Objekte schon da sind, wenn die Folie erscheint.
- Die Nummer eines Schritts ist das letzte Objekt, das er zeigt; ändere sie, um mehrere Objekte auf einmal zu zeigen.
- Die **Beschriftung** eines Schritts erscheint unter der Figur. Bleibt sie leer, nennt sie das letzte Objekt des Schritts, wie im Tab Konstruktion. Schalte **Beschriftungen unter der Figur** aus, wenn du gar keine willst.
- **Letzter Schritt blendet Hilfslinien aus** endet mit der fertigen Figur ohne Hilfslinien.

Klicke auf **Aufbau-Vorschau**, um die Schritte so durchzugehen wie auf der präsentierten Folie (→ und ←). **Erster Schritt bei Folienschritt** im rechten Bereich ordnet die Schritte zwischen die anderen Animationen der Folie ein.

Die Arbeitsfläche zeigt immer die ganze Konstruktion. In einem PDF bekommt jeder Schritt eine eigene Seite.

## Beim Präsentieren ziehen

In einer präsentierten oder geteilten Präsentation können alle die blauen und grünen Punkte in jedem Schritt ziehen, und die Figur folgt wie im Editor. Auf einem Touchscreen zieht ein Finger auf der Figur einen Punkt, statt die Folie weiterzublättern. Wird die Folie erneut gezeigt, ist die Figur wieder so, wie sie gespeichert wurde.

## Achsen, Raster und Farben

Im Tab **Figur** oder im rechten Bereich:

- **Achsen** nummeriert die x- und y-Achse.
- **Raster** zeichnet ein Raster, und freie Punkte rasten daran ein, im Editor und beim Präsentieren.
- **Für eine dunkle Folie** und **Für eine helle Folie** legen die Farben fest. Eine neue Figur passt sich der Folie an, auf der sie liegt.

Wenn du das Element auf der Folie in der Größe änderst, wird die Figur nie verzerrt: Seine Breite bestimmt den Maßstab, und ein höherer Rahmen zeigt mehr darüber und darunter.

## Exportieren

- **tkz-euclide kopieren** im rechten Bereich oder im Tab Figur des Editors kopiert die Figur als LaTeX für das Paket [tkz-euclide](https://ctan.org/pkg/tkz-euclide). Die Konstruktion selbst bleibt erhalten, sodass das Verschieben eines Punkts im LaTeX den Rest mitbewegt, und sie wird auf denselben Ausschnitt zugeschnitten wie auf der Folie.
- **Skript** im Tab Figur kopiert den Text der Konstruktion.
- Der Export als **PowerPoint (.pptx)** setzt die Figur als Bild auf ihre Folie.
