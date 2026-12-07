---
source: 0e24c3522496
---

# Venn-Diagramme

Gib einen Mengenausdruck ein, etwa `A \cap (B \cup C)`, und die Bereiche, die er bezeichnet, werden schattiert. Oder klicke Bereiche an, und der Ausdruck wird für dich in seiner einfachsten Form geschrieben. Baue die Schattierung beim Präsentieren Operation für Operation auf, prüfe eine Identität wie das De-Morgan-Gesetz mit beiden Seiten nebeneinander, trage die Anzahlen aus einer Textaufgabe ein und kopiere das Diagramm als TikZ in ein Paper.

## Ein Diagramm erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Venn-Diagramm**.
2. Der Editor öffnet sich mit *A* ∩ (*B* ∪ *C*), in vier Schritten aufgebaut. Überschreibe den Ausdruck, wähle unter **Ausgehen von…** ein anderes Diagramm oder wähle **Leer**.
3. Klicke auf **Einfügen**.

Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Venn-Diagramm bearbeiten…**.

## Ausdrücke schreiben

Tippe in das Feld **Schattieren** oben. TeX aus einem Paper, die Symbole auf dem Tastenfeld links und normale Tastaturzeichen funktionieren alle:

| Operation | Darstellung | Eingabe, beliebig |
|---|---|---|
| Vereinigung | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Schnittmenge | *A* ∩ *B* | `\cap` `∩` `&` `and` oder `AB` direkt nebeneinander |
| Differenz | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Symmetrische Differenz | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Komplement | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Grundmenge | *U*, Ω, *S*, ξ | die Beschriftung der Grundmenge, `U`, `\Omega`, `\xi` oder `\mathcal{E}` |
| Leere Menge | ∅ | `\varnothing` `\emptyset` `∅` |

Zuerst wird das Komplement gelesen, dann die Schnittmenge, dann Vereinigung, Differenz und symmetrische Differenz von links nach rechts. Wenn diese Reihenfolge etwas entschieden hat, zeigt die Zeile unter dem Feld mit Klammern, wie gelesen wurde: `A \cup B \setminus C` wird als (*A* ∪ *B*) ∖ *C* gelesen.

Wenn sich der Ausdruck nicht lesen lässt, sagt die Zeile unter dem Feld, warum, und markiert die Stelle. Das Diagramm behält seine letzte Schattierung, bis der Ausdruck wieder lesbar ist.

In Ausdrücken wird jede Menge mit einem Buchstaben benannt. Ihre Beschriftung im Diagramm kann im Tab **Stil** beliebig sein, etwa `\text{French}`.

## Mengen und Anordnungen

In der linken Spalte legst du fest, wie viele Mengen es gibt, von einer bis vier, und wie sie angeordnet sind. Zwei Mengen können sich überschneiden, ineinander liegen oder getrennt sein, drei können sich überschneiden, in einer Reihe liegen oder verschachtelt sein. Vier Mengen werden als Ellipsen gezeichnet, da vier Kreise nicht alle 16 Bereiche bilden können.

Ziehe am Umriss einer Menge, um sie zu verschieben, und halte `Shift` gedrückt, um ihre Größe zu ändern. Ein Bereich, für den die Anordnung keinen Platz hat, wird nicht gezeichnet. Schattiert der Ausdruck ihn, weist der Bereich rechts darauf hin.

## Bereiche anklicken

Klicke auf einen Bereich, um ihn zu schattieren oder die Schattierung zu entfernen. Der Ausdruck wird als einfachster Ausdruck neu geschrieben, der das Schattierte bezeichnet, in der Schreibweise, in der du ihn eingegeben hast. **Rückgängig** holt zurück, was du geschrieben hattest.

Der Tab **Bereiche** listet jeden Bereich mit Nummer (I bis VIII bei drei Mengen, in der üblichen Lehrbuchreihenfolge), mit Namen, etwa *A* ∩ *B*′ ∩ *C*′, und in Worten, etwa *nur A*. Klicke auf eine Zeile, um den Bereich zu schattieren. **Bereiche beschriften** schreibt die Nummern oder Namen ins Diagramm.

## Schrittweise aufbauen

Im Tab **Schritte** erzeugt **Aufbauen** Schritte aus dem Ausdruck. Für jede Operation, von innen nach außen, schraffiert ein Schritt ihre beiden Seiten in unterschiedlichen Richtungen, und der nächste füllt das Ergebnis. Jeder Schritt bekommt eine Bildunterschrift, die erklärt, was die Operation bedeutet. **Ein Schritt pro Seite** überspringt die Operationen.

Die Schritte sind Ebenen, die du bearbeiten kannst. Jede Ebene ist ein Ausdruck mit einem Stil (gefüllt, Linien in vier Richtungen, Punkte oder Umriss), einer Farbe, dem Schritt, in dem sie erscheint, und dem Schritt, nach dem sie verschwindet. **Ebene hinzufügen** fügt eine am Ende hinzu, etwa um am Ende des Aufbaus einen Bereich zu umranden. Bildunterschriften können `$…$` für Mathe verwenden.

## Zwei Seiten vergleichen

Ein Ausdruck mit `=`, `\neq`, `\subseteq` oder `\supseteq` zeichnet beide Seiten nebeneinander, mit der Relation dazwischen und einem Ergebnis darunter: ob sie gilt und, falls nicht, welche Bereiche den Unterschied ausmachen. Klicke in einem der beiden Diagramme auf einen Bereich, um diese Seite zu ändern.

Eine Anordnung, die einen Bereich auslässt, zählt ihn als leer. Ist *A* also innerhalb von *B* gezeichnet, gilt *A* ∩ *B* = *A*, und der Bereich rechts sagt, dass dies wegen der Anordnung gilt.

## Zahlen in den Bereichen

Wähle im Tab **Zahlen**, was in die Bereiche kommt:

- **Anzahlen**: Schreibe Angaben, eine pro Zeile, etwa `|U| = 40`, `|F \cap S| = 7` oder `n(F) = 22`. Die Anzahl jedes Bereichs wird daraus berechnet. Bereiche, die durch die Angaben nicht festgelegt sind, zeigen ein Fragezeichen. Die Gesamtzahl der schattierten Menge kann trotzdem feststehen: Aus `|F| = 22`, `|S| = 18` und `|F \cap S| = 7` ergibt sich |*F* ∪ *S*| = 33 auch ohne |*U*|.
- **Wahrscheinlichkeit**: Genauso, mit Angaben wie `P(A) = 0.3`, `P(A \cap B) = 1/10` oder `P(A | B) = 0.5`, wobei sich die Bereiche zu 1 addieren.
- **Elemente**: Liste die Elemente jeder Menge auf, durch Kommas getrennt (Bereiche wie `1..12` funktionieren), und jedes Element wird in seinen Bereich geschrieben.

Der Bereich rechts nennt jede Angabe, die er nicht lesen kann oder die den darüberstehenden widerspricht, sowie jede Anzahl, die negativ oder nicht ganzzahlig herauskommt.

**Aufdecken** zeigt die Zahlen alle auf einmal oder von innen nach außen, einen Schritt pro Ring: zuerst die Mitte, dann die Bereiche in zwei Mengen, dann in einer, dann außerhalb. In dieser Reihenfolge werden solche Aufgaben gelöst.

## Präsentieren

Jede Ebene, Zahl und Bildunterschrift erscheint in ihrem Schritt und wird eingeblendet. **Frühere Schritte abblenden** blendet ab, was vorher kam. **Aufbau-Vorschau** geht ihn im Editor Schritt für Schritt durch. **Erster Schritt bei Folienschritt** lässt die Schritte des Diagramms später auf der Folie beginnen.

Auf der Arbeitsfläche ist der letzte Schritt zu sehen. Ein PDF hat für jeden Schritt eine Seite. Beim Export nach PowerPoint wird das Diagramm als Bild eingefügt, die Schraffur als Linien gezeichnet.

## TikZ

**TikZ kopieren** (im Editor oder im rechten Bereich) kopiert das Diagramm als reines TikZ. Jede Menge ist ein Pfad-Makro, etwa `\setA`, und jedes schattierte Teilstück ist ein Scope aus `\clip`s. Das Äußere einer Menge ist die Grundmenge zusammen mit der Menge, mit der Even-Odd-Regel beschnitten. Schraffuren benötigen `\usetikzlibrary{patterns}`. Setze im Editor ein Häkchen bei **Beamer-Schritte**, um jeden Schritt für Beamer in `\only<…>` einzuschließen. **Ausdruck kopieren** kopiert den Ausdruck als TeX.
