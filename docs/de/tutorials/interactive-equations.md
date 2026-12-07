---
source: 0d7a159a7490
---

# Interaktive Gleichungen

Erkläre eine Gleichung Stück für Stück. Markiere Teile davon als Terme und gib jedem eine Farbe, eine Beschriftung und eine kurze Erklärung. Beim Präsentieren färbt jeder Druck auf → den nächsten Term ein, blendet den Rest ab und beschriftet ihn. Wer ein geteiltes Deck liest, kann auf einen Term zeigen, um zu sehen, was er bedeutet.

## Eine erstellen

1. Öffne **Einfügen** in der Werkzeugleiste und klicke unter **Mathe und Code** auf **Interaktive Gleichung**.
2. Tippe den LaTeX-Code der Gleichung links in **Gleichung** ein. Die Symbolpalette darunter fügt Symbole an der Cursorposition ein. Rechts wird die Gleichung so dargestellt, wie sie auf der Folie erscheint.
3. Markiere ihre Terme (siehe unten) und klicke dann auf **Einfügen**.

Um sie später zu ändern, doppelklicke auf die Gleichung oder wähle sie aus und klicke im rechten Bereich auf **Gleichung bearbeiten…**.

## Terme markieren

Klicke im Modus **Terme auswählen** auf einen Teil der dargestellten Gleichung, um ihn auszuwählen:

- Klicke auf ein Symbol, um es auszuwählen. Klicke erneut, um mehr drumherum auszuwählen: den Zähler, in dem es steht, dann den ganzen Bruch und so weiter.
- Ziehe von einem Symbol zu einem anderen, um alles dazwischen auszuwählen.
- `Shift`-Klick erweitert die Auswahl.
- Wenn du Text im Feld **Gleichung** auswählst, wird derselbe Teil in der Darstellung ausgewählt.

Sobald der gewünschte Teil umrandet ist, klicke auf **Term erstellen** oder drücke `Enter`. Der Term erscheint in der Liste **Terme**, wo du ihm Folgendes gibst:

- eine **Farbe**: Klicke auf den Punkt für die Palette oder auf **+** für eine beliebige Farbe
- eine **Beschriftung**, etwa *Likelihood*
- eine **Erklärung**, eine kurze Zeile, die mit der Beschriftung angezeigt wird

Die Reihenfolge der Liste ist die Reihenfolge, in der die Terme durchlaufen werden; mit den Pfeilen verschiebst du einen Term nach vorn oder hinten. Der Papierkorb entfernt einen Term, behält aber seine Mathematik.

Im LaTeX-Code wird ein Term als `\term{name}{…}` geschrieben, du kannst Terme also auch selbst eintippen:

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

Derselbe Name kann an mehreren Stellen verwendet werden; diese Stellen werden dann gemeinsam eingefärbt. Ein Term kann auch andere Terme enthalten.

## Beschriftungen

Wähle unter **Beschriftungen**, wie Terme beschriftet werden:

| Stil | Was er zeigt |
|-------|---------------|
| Markierung (Standard) | Einen getönten Kasten um den Term, mit einer Linie zu einer Karte mit Beschriftung und Erklärung |
| Klammer | Eine geschweifte Klammer unter dem Term (bei einem Zähler darüber) mit Beschriftung und Erklärung |
| Satz | Einen Satz unter der Gleichung, dessen Satzteile in den Farben der Terme stehen, die sie beschreiben |

Für **Satz** tippst du den Satz ein, wählst einige Wörter darin aus und klickst unter **Ausgewählte Wörter verknüpfen mit** auf den Term, den sie beschreiben. Ein verknüpfter Satzteil wird als `[words](name)` geschrieben.

Ein Term in der oberen Hälfte der Gleichung, etwa ein Zähler, wird darüber beschriftet, alle anderen darunter. Wenn alle Terme gleichzeitig beschriftet sind, weichen Beschriftungen, die sich überlappen würden, zur Seite oder in eine andere Zeile aus. Beschriftungen können über den Rahmen des Elements hinausragen, lass also auf der Folie Platz drumherum; die gestrichelte Linie in der Vorschau des Editors ist der Rand des Rahmens, und **Rahmen** unter **Größe** legt ihn fest.

## Präsentieren

Wähle unter **Präsentieren**, wie Terme gezeigt werden:

- **Pro Schritt einen Term einfärben**: Jeder Druck auf → (oder ein Presenter) färbt den nächsten Term ein und beschriftet ihn. ← geht einen Schritt zurück.
- **Einen Term einfärben, solange der Zeiger darauf ist**: Alle Terme sind eingefärbt, und wenn du auf einen zeigst (oder ihn antippst), wird er beschriftet.
- **Beides**: Schritte für deinen Vortrag und Zeigen für alle, die das Deck später lesen.

Die Schritte zählen zusammen mit den Fragmenten der Folie. **Erster Term bei Schritt** legt fest, bei welchem Schritt der erste Term eingefärbt wird: Stell es auf 2, wenn zuerst ein Fragment erscheinen soll. **Mit einem Schritt abschließen, der alle Terme einfärbt** fügt einen letzten Schritt hinzu, der alle beschriftet, und **Frühere Terme schwach eingefärbt lassen** lässt die Terme, die du schon durchlaufen hast, getönt.

Klicke im Editor auf **Vorschau**, um jeden Schritt so zu sehen, wie er aussehen wird.

Auf der Arbeitsfläche zeigt die Gleichung alle Terme beschriftet, damit du siehst, wie viel Platz die Beschriftungen brauchen. In einem PDF bekommt jeder Schritt eine eigene Seite, wie bei Fragmenten.
