---
source: a51aa2de9640
---

# Versionsverlauf

**Verlauf** (neben Teilen) speichert Versionen einer Präsentation, zu denen du zurückkehren kannst, und zeigt, was sich zwischen einer Version und dem aktuellen Stand geändert hat.

## Versionen speichern und wiederherstellen

1. Wähle **Verlauf**.
2. Gib der Version bei Bedarf einen Namen (optional) und klicke auf **Speichern**.
3. Um zu einer Version zurückzukehren, klicke daneben auf **Wiederherstellen**.

Bevor ein KI-Agent nach einer Weile zum ersten Mal etwas ändert, wird ebenfalls eine Version gespeichert, sodass du seine Änderungen auch hier rückgängig machen kannst (siehe [KI-Mitarbeiter](./ai-collaborators.md)).

## Versionen vergleichen

Vergleiche zwei beliebige Versionen, um genau zu sehen, was sich geändert hat: welche Folien hinzugefügt oder entfernt wurden und welche Elemente verschoben, in der Größe geändert oder inhaltlich bearbeitet wurden.

## Den Vergleich öffnen

Es gibt zwei Möglichkeiten, Versionen zu vergleichen:

### Aus Snapshots

1. Öffne deine Präsentation im Editor.
2. Wähle **Verlauf**.
3. Klicke neben einem gespeicherten Snapshot auf **Vergleichen**.
4. Die Vergleichsansicht öffnet sich und vergleicht diesen Snapshot mit dem aktuellen Stand deiner Präsentation.

### Aus dem Git-Verlauf

1. Klicke oben rechts im Editor auf **Sync** und wähle **Git-Verlauf…**.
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

Klicke auf eine Folie in der Liste, um rechts ihre Details zu sehen.

### Detailbereich (rechts)

Für **geänderte Folien** zeigt der Bereich zwei Abschnitte:

**Folieneigenschaften** – Änderungen an der Folie selbst (Hintergrundfarbe, Sprechernotizen, Übergang, Abschnittsbezeichnung).

**Elementänderungen** – eine Liste aller Elemente, die hinzugefügt, entfernt oder geändert wurden. Jeder Eintrag zeigt:

- Ein Symbol für die Art der Änderung (Verschieben, Größenänderung, Inhaltsänderung, Stiländerung)
- Den Elementtyp (Text, Bild, Form usw.)
- Ein Status-Badge

Klicke auf eine Zeile, um sie aufzuklappen und die einzelnen Eigenschaftsänderungen zu sehen, zum Beispiel:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Änderungskategorien

Der Vergleich ordnet Elementänderungen diesen Kategorien zu:

| Status | Bedeutung | Beispiel |
|--------|---------|---------|
| **added** | Element ist in der aktuellen, aber nicht in der alten Version vorhanden | Neues Bild hinzugefügt |
| **removed** | Element war in der alten Version vorhanden, wurde aber gelöscht | Textfeld entfernt |
| **moved** | Position (x, y) hat sich geändert | Element an eine neue Stelle gezogen |
| **resized** | Abmessungen (Breite, Höhe) haben sich geändert | Bild breiter gezogen |
| **content-changed** | Inhalt des Elements wurde bearbeitet | Text geändert, Bildquelle ausgetauscht |
| **style-changed** | Visuelle Eigenschaften haben sich geändert | Deckkraft, Füllfarbe, Eckenradius |

Wurde ein Element sowohl verschoben als auch in der Größe geändert, erscheint es als „moved“ (die bedeutendere räumliche Änderung). Inhaltsänderungen haben Vorrang vor Stiländerungen.

## So funktioniert die Zuordnung

Der Vergleich ordnet Folien und Elemente über ihre internen IDs zu, nicht über Position oder Inhalt. Das bedeutet:

- **Folien umsortieren** zählt nicht als Änderung – der Vergleich erkennt, dass Folie 3 an Position 1 gerutscht ist.
- **Elemente umsortieren** (in den Vordergrund / in den Hintergrund) ändert `zIndex` und erscheint als Stiländerung.
- **Folie duplizieren** erzeugt eine neue Folie mit neuen IDs, daher erscheint sie als „added“ (nicht als geänderte Kopie).

::: tip
Kleine Gleitkommaabweichungen bei der Position (unter 0,5px) werden ignoriert, damit Rundungen beim Ziehen keine unnötigen Änderungen anzeigen.
:::

## Tipps

- **Schneller Check nach großen Änderungen**: Speichere einen Snapshot, nimm deine Änderungen vor und vergleiche dann, um vor dem Vortrag alles zu prüfen.
- **Änderungen von Teammitgliedern prüfen**: Wenn jemand in dein gemeinsames GitHub-Repo pusht, lade den Git-Verlauf und vergleiche den Commit mit deiner lokalen Version.
- **Ungewollte Änderungen finden**: Wenn eine Präsentation nach dem Wiederherstellen aus einem Backup anders aussieht, vergleiche, um zu sehen, welche Elemente sich verschoben haben.
