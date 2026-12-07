---
source: b1a8f0c103d1
---

# Versionsverlauf

**Datei › Versionsverlauf…** speichert Versionen einer Präsentation, zu denen du zurückkehren kannst, und zeigt, was sich seit einer Version geändert hat.

## Versionen speichern und wiederherstellen

1. Wähle **Datei › Versionsverlauf…**.
2. Gib der Version bei Bedarf einen Namen (optional) und klicke auf **Speichern**.
3. Um zu einer Version zurückzukehren, klicke daneben auf **Wiederherstellen**.

Eine Version wird außerdem gespeichert, bevor ein KI-Agent nach längerer Zeit seine erste Änderung vornimmt. So kannst du seine Änderungen auch hier rückgängig machen (siehe [KI-Mitarbeiter](./ai-collaborators.md)).

## Versionen vergleichen

Vergleiche zwei beliebige Versionen, um genau zu sehen, was sich geändert hat: welche Folien hinzugefügt oder entfernt wurden und welche Elemente verschoben, in der Größe geändert oder inhaltlich bearbeitet wurden.

## Vergleich öffnen

Du kannst Versionen auf zwei Arten vergleichen:

### Über Snapshots

1. Öffne deine Präsentation im Editor.
2. Wähle **Datei › Versionsverlauf…**.
3. Klicke neben einem gespeicherten Snapshot auf **Vergleichen**.
4. Die Vergleichsansicht öffnet sich und vergleicht diesen Snapshot mit dem aktuellen Stand deiner Präsentation.

### Über den Git-Verlauf

1. Klicke oben rechts im Editor auf **Synchronisieren** und wähle **Git-Verlauf…**.
2. Klicke neben einem Commit auf **Vergleichen**.
3. Die Vergleichsansicht öffnet sich und vergleicht die Präsentation zu diesem Commit mit deiner aktuellen Version.

::: tip
Speichere vor größeren Änderungen einen Snapshot, damit du immer einen Vergleichspunkt hast. Snapshots sind kostenlos und sofort erstellt.
:::

## Die Vergleichsansicht lesen

Die Vergleichsansicht ist ein zweigeteiltes Fenster:

### Folienliste (linker Bereich)

Jede Folie deiner Präsentation erscheint mit einem farbigen Statuspunkt:

| Farbe | Bedeutung |
|-------|---------|
| Grün | Folie wurde hinzugefügt (neu in der aktuellen Version) |
| Rot | Folie wurde entfernt (nur in der alten Version vorhanden) |
| Gelb | Folie wurde geändert (Elemente oder Eigenschaften geändert) |
| Grau | Folie ist unverändert |

Die Kopfzeile zeigt eine Zusammenfassung: Anzahl der hinzugefügten, entfernten und geänderten Folien.

Klicke auf eine Folie in der Liste, um ihre Details im rechten Bereich zu sehen.

### Detailbereich (rechts)

Bei **geänderten Folien** zeigt der Bereich zwei Abschnitte:

**Folieneigenschaften**: Änderungen an der Folie selbst (Hintergrundfarbe, Sprechernotizen, Übergang, Abschnittsbezeichnung).

**Elementänderungen**: eine Liste aller Elemente, die hinzugefügt, entfernt oder geändert wurden. Jeder Eintrag zeigt:

- Ein Symbol für die Art der Änderung (Verschieben, Größenänderung, Inhaltsänderung, Stiländerung)
- Den Elementtyp (Text, Bild, Form usw.)
- Ein Status-Badge

Klicke auf eine Zeile mit einer Elementänderung, um sie aufzuklappen und die einzelnen Eigenschaftsunterschiede zu sehen, zum Beispiel:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Arten von Änderungen

Der Vergleich ordnet Elementänderungen diesen Kategorien zu:

| Status | Bedeutung | Beispiel |
|--------|---------|---------|
| **added** | Element ist in der aktuellen, aber nicht in der alten Version vorhanden | Neues Bild hinzugefügt |
| **removed** | Element war in der alten Version vorhanden, wurde aber gelöscht | Textfeld entfernt |
| **moved** | Position (x, y) hat sich geändert | Element an eine neue Stelle gezogen |
| **resized** | Abmessungen (Breite, Höhe) haben sich geändert | Bild breiter gezogen |
| **content-changed** | Inhalt des Elements wurde bearbeitet | Text geändert, Bildquelle ausgetauscht |
| **style-changed** | Visuelle Eigenschaften haben sich geändert | Deckkraft, Füllfarbe, Eckenradius |

Wurde ein Element sowohl verschoben als auch in der Größe geändert, erscheint es als „moved“ (die wichtigste räumliche Änderung). Inhaltsänderungen haben Vorrang vor Stiländerungen.

## So funktioniert die Zuordnung

Der Vergleich ordnet Folien und Elemente über ihre internen IDs zu, nicht über Position oder Inhalt. Das bedeutet:

- **Folien umsortieren** zählt nicht als Änderung: Der Vergleich erkennt, dass Folie 3 an Position 1 gerückt ist.
- **Elemente umsortieren** (in den Vordergrund / in den Hintergrund) ändert `zIndex` und erscheint als Stiländerung.
- **Eine Folie duplizieren** erzeugt eine neue Folie mit neuen IDs. Sie erscheint daher als „added“ (nicht als geänderte Kopie).

::: tip
Kleine Rundungsunterschiede bei der Position (unter 0,5px) werden ignoriert, damit Rundungen beim Ziehen keine überflüssigen Änderungen erzeugen.
:::

## Tipps

- **Schnelle Kontrolle nach großen Änderungen**: Speichere einen Snapshot, nimm deine Änderungen vor und vergleiche dann, um vor dem Vortrag alles zu prüfen.
- **Änderungen von Teammitgliedern prüfen**: Wenn jemand in dein gemeinsames GitHub-Repository pusht, hol dir den Git-Verlauf und vergleiche den Commit mit deiner lokalen Version.
- **Unerwünschte Änderungen finden**: Wenn eine Präsentation nach dem Wiederherstellen aus einer Sicherung anders aussieht, vergleiche, um zu sehen, welche Elemente sich verschoben haben.
