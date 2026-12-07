---
source: 14b752270ddd
---

# Logikdiagramme

Zeichne Logikschaltungen aus Gattern, Eingängen, Ausgängen, Takten und Flipflops, und die Folie zeigt jedes Signal so, wie es gerade ist: Schalte einen Eingang um oder lass den Takt bei einem Schritt ticken, sieh zu, wie die Änderung durch die Gatter läuft, und behalte die Wahrheitstabelle neben dem Diagramm, mit hervorgehobener aktueller Zeile. Dasselbe Diagramm lässt sich als CircuiTikZ in ein Paper kopieren, seine Wahrheitstabelle als LaTeX-tabular.

## Ein Diagramm erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Logikgatter**.
2. Der Editor öffnet sich mit einem Halbaddierer. Ändere ihn, wähle unter **Ausgehend von…** ein anderes Diagramm oder wähle **Leer**.
3. Klicke auf **Einfügen**.

Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Logikdiagramm bearbeiten…**.

## Platzieren und Verbinden

In der linken Spalte findest du die Bauteile. Wähle eines aus (oder drücke seine Taste) und klicke, um es zu platzieren:

| Bauteil | Taste | Ausgang |
|---|---|---|
| Eingang | `I` | sein Wert |
| Ausgang | `O` | leuchtet bei 1 |
| Takt | `K` | tickt bei jedem Schritt |
| AND | `A` | 1, wenn alle Eingänge 1 sind |
| OR | `R` | 1, wenn mindestens einer 1 ist |
| NOT | `N` | das Gegenteil |
| NAND, NOR | | das Gegenteil von AND, OR |
| XOR | `X` | 1, wenn eine ungerade Anzahl 1 ist |
| XNOR | | 1, wenn eine gerade Anzahl 1 ist |
| Puffer | | derselbe Wert |
| D-Flipflop | `F` | D, übernommen bei steigender Taktflanke |

- AND, OR, NAND, NOR, XOR und XNOR haben zwei bis vier Eingänge. Ändere die Anzahl im rechten Bereich.
- Ziehe mit **Leitung** (`W`) von einem Pin zu einem Pin. Leitungen verlaufen waagerecht, senkrecht und wieder waagerecht. Beginnt oder endet das Ziehen auf einer Leitung, entsteht dort ein Knotenpunkt mit Punkt.
- Ziehe mit **Auswählen** (`V`) ein Bauteil oder einen Knotenpunkt, um es zu verschieben; die Leitungen folgen. Wähle eine Leitung aus und ziehe ihren runden Griff, um ihr senkrechtes Stück zu verschieben.
- Klicke auf das Kästchen eines Eingangs, um ihn auf 0 oder 1 zu setzen; das Diagramm passt sich sofort an.
- `Delete` entfernt die Auswahl. `Ctrl+Z` und `Ctrl+Shift+Z` machen rückgängig und wiederholen.

## Signale

Jede Leitung zeigt ihr Signal: grün für 1, grau für 0 und gestrichelt bernsteinfarben für unbekannt, etwa bei einem Eingang, der mit nichts verbunden ist, oder einem Latch, bevor es gesetzt wurde. Ausgänge leuchten bei 1, Eingänge zeigen ihren Wert. Mit **Leitungen nach Signal färben** schaltest du die Farben aus.

- Ein Gatter entscheidet selbst, wenn ein Eingang das Ergebnis schon festlegt: Eine 0 an einem AND ergibt 0, auch wenn der andere Eingang unbekannt ist.
- Latches und Flipflops merken sich ihren Zustand von einem Schritt zum nächsten. Ein D-Flipflop übernimmt D bei steigender Taktflanke.
- Der Bereich „Diagramm“ warnt vor Eingängen, die mit nichts verbunden sind, vor einer Leitung, die von zwei widersprüchlichen Ausgängen getrieben wird, und vor einer Schleife, die sich nie stabilisiert (ein ungerader Ring aus Invertern); diese zeigt er als unbekannt an.

## Wahrheitstabellen

Ein Diagramm ohne Flipflops, Takte oder Rückkopplung und mit bis zu sechs Eingängen hat eine Wahrheitstabelle, die durch Ausprobieren aller Eingaben berechnet wird. Sie steht im Bereich „Diagramm“, und die Zeile für die aktuellen Eingänge ist hervorgehoben. Aktiviere **Auf der Folie anzeigen**, um sie neben dem Diagramm zu zeichnen; dort folgt die hervorgehobene Zeile den Eingängen, wenn sie umschalten. **Als LaTeX kopieren** kopiert sie als tabular.

Die Eingänge bilden die Spalten der Tabelle in der Reihenfolge von oben nach unten im Diagramm, die Ausgänge ebenso.

## Schrittweiser Aufbau beim Präsentieren

- Ein Eingang beginnt bei 0 oder 1 und schaltet bei den Schritten um, die du angibst, etwa `1, 3`.
- Ein Takt ist bei seinem ersten Schritt high, beim nächsten low und so weiter, bis er stoppt.
- Bauteile und Leitungen können bei einem Schritt erscheinen, und jeder Schritt kann eine Beschriftung haben.
- Schaltet ein Eingang um, erscheint der neue Wert jeder Leitung nach den Werten, die in der Logik davor liegen, sodass die Änderung durch die Gatter läuft.
- **Erster Schritt bei Folienschritt** stimmt die Schritte des Diagramms mit den anderen Fragmenten der Folie ab.
- **Aufbau-Vorschau** im Editor geht das Diagramm so Schritt für Schritt durch, wie es die Folie tun wird.

Die Arbeitsfläche zeigt das Diagramm so, wie die Folie beginnt, mit allen Bauteilen. Ein gedrucktes PDF hat für jeden Schritt eine Seite mit den Signalen dieses Schritts.

## CircuiTikZ

**CircuiTikZ kopieren** kopiert das Diagramm, wobei jedes Gatter als CircuiTikZ-Logikport an seiner Position steht und jede Leitung zwischen deren Ankern gezeichnet wird:

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

CircuiTikZ zeichnet seine Ports in eigener Größe, daher können die Abstände etwas von der Folie abweichen. Prüfe die Pins eines D-Flipflops mit deiner CircuiTikZ-Version: Der Export verwendet Pin 1 für D, Pin 3 für den Takt, Pin 6 für Q und Pin 4 für Q̄.

Der PowerPoint-Export zeichnet das Diagramm als Bild, so wie die Folie beginnt, mit den Beschriftungen als einfachem Text.
