---
source: d48db9ab567b
---

# Schaltpläne

Zeichne Schaltpläne aus Bauteilen auf einem Raster, zeig den Strom, der durch sie fließt, und was ihre Messgeräte anzeigen, bau sie beim Präsentieren Schritt für Schritt auf und übernimm dieselbe Schaltung als CircuiTikZ-Code in ein Paper.

## Schaltung erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klick auf **Schaltung**.
2. Der Editor öffnet sich mit einer Batterie, einem Schalter, einem Widerstand und einer Lampe. Ändere sie, wähl eine andere Schaltung unter **Beginnen mit…** oder wähl **Leer**.
3. Klick auf **Einfügen**.

Um sie später zu ändern, doppelklick auf die Schaltung oder wähl sie aus und klick im rechten Bereich auf **Schaltung bearbeiten…**.

## Zeichnen

In der linken Spalte findest du die Bauteile. Wähl eines aus (oder drück seine Taste) und zieh zwischen zwei Punkten auf der Zeichenfläche:

| Bauteil | Taste | Wert |
|---|---|---|
| Leitung | `W` | |
| Widerstand | `R` | Ohm |
| Kondensator | `C` | Farad |
| Spule | `L` | Henry |
| Batterie | `B` | Volt |
| Gleichspannungsquelle | `E` | Volt |
| Wechselspannungsquelle | | Volt |
| Stromquelle | `I` | Ampere |
| Schalter | `S` | |
| Diode | `D` | |
| Lampe | `X` | Ohm |
| Amperemeter | `A` | |
| Voltmeter | `M` | |
| Masse | `G` | |

- Punkte rasten auf einem Raster von einem halben Zentimeter ein. Halt `Alt` gedrückt, um abseits des Rasters zu zeichnen.
- Eine schräg gezogene Leitung knickt einmal rechtwinklig ab, zuerst waagerecht, wenn sie breiter als hoch ist. Halt `Shift` gedrückt für eine gerade, schräge Leitung, etwa quer über eine Brücke.
- Klickst du mit einem gewählten Bauteil auf eine Leitung, wird diese Leitung zu dem Bauteil. So kannst du eine Schaltung zuerst als Schleife aus Leitungen zeichnen und die Bauteile danach einsetzen.
- Ein Klick auf einen leeren Punkt setzt ein 2 cm langes Bauteil.
- Beginnt oder endet ein Ziehen mitten auf einer Leitung, wird die Leitung dort geteilt und es entsteht ein Knoten.
- Mit **Masse** klickst du auf einen Eckpunkt oder eine Leitung, um sie dort zu erden. Alle Massen sind derselbe Punkt.

Mit **Auswählen** (`V`):

- Zieh einen Eckpunkt oder ein Bauteil, um es zu verschieben. Leg einen Eckpunkt auf einem anderen ab, um sie zu verbinden.
- `Delete` entfernt die Auswahl. Ein Eckpunkt, an dem danach nichts mehr hängt, verschwindet ebenfalls.
- `Ctrl+Z` und `Ctrl+Shift+Z` machen rückgängig und wiederholen.

## Bauteile und Eckpunkte

Wähl ein Bauteil aus, um seine Art zu ändern, es umzukehren, die Seite von Beschriftung und Wert zu tauschen, ihm eine Beschriftung, einen Wert, einen Strompfeil oder Spannungsmarken zu geben oder den Schritt festzulegen, bei dem es erscheint.

- Eine Batterie oder Quelle verläuft vom Minuspol zum Pluspol, eine Diode von der Anode zur Kathode. **Umkehren** dreht sie um.
- Werte können SI-Präfixe haben: `4.7k`, `100n`, `2.2µ` (oder `2.2u`). Sie werden mit ihrer Einheit angezeigt, etwa 4,7 kΩ.
- Ein Schalter kann geschlossen beginnen und sich bei einem Schritt öffnen oder schließen.

Wähl einen Eckpunkt aus, um ihm eine Markierung zu geben (einen Punkt oder einen offenen Kreis für einen Anschluss), ihn in beliebiger Richtung zu erden oder ihn zu beschriften. **Auto** setzt einen Punkt, wo drei oder mehr Verbindungen zusammentreffen.

## Strom und Messwerte

Parallax berechnet die Schaltung, während du sie zeichnest: die Spannung an jedem Punkt und den Strom durch jedes Bauteil, sobald sich alles eingeschwungen hat (ihr stationärer Gleichstromzustand).

- Punkte laufen in Richtung der technischen Stromrichtung entlang der Leitungen und Bauteile, schneller, wo mehr Strom fließt.
- Eine Lampe leuchtet entsprechend der Leistung, die sie aufnimmt.
- Amperemeter und Voltmeter zeigen ihren Messwert.
- Wählst du ein Bauteil aus, siehst du den Strom hindurch und die Spannung darüber. Wählst du einen Eckpunkt aus, siehst du seine Spannung.

Schalte das mit **Strom anzeigen** und **Messwerte anzeigen** im Bereich Schaltung des Editors oder im rechten Bereich aus. Kondensatoren gelten als offen und Spulen als Leitungen, wie im eingeschwungenen Zustand, und Wechselspannungsquellen gelten als 0 V. Eine Diode leitet mit 0,7 V Spannungsabfall oder gar nicht.

Der Bereich Schaltung warnt vor losen Enden (einem Leitungsende, das mit nichts verbunden ist) und vor einer Quelle, die durch eine Leitung, einen geschlossenen Schalter oder ein Amperemeter kurzgeschlossen ist.

## Aufbau beim Präsentieren

Jedes Bauteil hat den Schritt, bei dem es erscheint, und ein Schalter kann bei einem Schritt umschalten. Bei jedem Schritt berechnet Parallax nur, was bis dahin gezeichnet ist, mit jedem Schalter im jeweiligen Zustand. So kann eine Folie zeigen, wie der Strom in einer Schaltung wächst, wenn Zweige hinzukommen, oder wie er einsetzt, wenn ein Schalter schließt.

- Jeder Schritt kann eine Bildunterschrift haben, die ab diesem Schritt bis zur nächsten Bildunterschrift unter der Schaltung steht.
- **Erster Schritt bei Folienschritt** stimmt die Schritte der Schaltung mit den anderen Fragmenten der Folie ab.
- **Frühere Schritte abblenden** dunkelt ab, was schon gezeichnet ist. Es ist aus, solange du es nicht einschaltest, da der Strom auch durch das Vorherige fließt.
- **Aufbau-Vorschau** im Editor geht die Schaltung Schritt für Schritt durch wie später die Folie.

Die Zeichenfläche zeigt die Schaltung im Endzustand, mit stillstehenden Punkten; beim Präsentieren bewegen sie sich. Ein gedrucktes PDF hat für jeden Schritt eine Seite mit den Messwerten dieses Schritts.

## CircuiTikZ

**CircuiTikZ kopieren** (im Editor und im rechten Bereich) kopiert die Schaltung als CircuiTikZ-Code, mit jedem Bauteil als Pfad zwischen seinen zwei Punkten:

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

Quellen werden vom Minuspol zum Pluspol geschrieben. CircuiTikZ hat zwischen Versionen geändert, in welche Richtung es die Polarität einer Quelle zeichnet. Prüf also deine Version (ihre Option `voltage dir`), falls eine Quelle umgekehrt erscheint.

Der PowerPoint-Export zeichnet die Schaltung als Bild im Endzustand, mit ihren Beschriftungen als einfachem Text statt KaTeX.
