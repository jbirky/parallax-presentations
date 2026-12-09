---
source: 74493ff7b9e5
---

# Versionsverlauf

**Verlauf** (neben Teilen) speichert Versionen einer Präsentation, zu denen du zurückkehren kannst, und zeigt, was sich zwischen einer Version und jetzt geändert hat.

## Versionen speichern und wiederherstellen

1. Wähle **Verlauf**.
2. Gib der Version bei Bedarf einen Namen (optional) und klicke auf **Speichern**.
3. Um zu einer Version zurückzukehren, klicke daneben auf **Wiederherstellen**.

Beim Wiederherstellen wird der Stand direkt davor als Version namens **Vor dem Wiederherstellen** gespeichert, sodass du auch eine Wiederherstellung rückgängig machen kannst.

## Sicherungspunkte

Du musst keine Versionen speichern, um zurückzugehen. Während du bearbeitest, legt Parallax **Sicherungspunkte** an: den Stand der Präsentation vor deinen Änderungen, höchstens einen alle 10 Minuten, solange sie sich ändert. Änderungen von Mitbearbeitenden, KI-Agenten und der Desktop-App zählen ebenfalls. Jede Präsentation behält ihre letzten 30 Sicherungspunkte, und diese zählen nicht zu den Versionen, die du speichern kannst. Zeichnen auf Folien während einer Präsentation erzeugt keinen Sicherungspunkt.

Um zu einem früheren Stand zurückzukehren, öffne **Verlauf**, such den Sicherungspunkt aus etwa dieser Zeit und klicke auf **Vergleichen**, um ihn zu prüfen, oder auf **Wiederherstellen**, um zu ihm zurückzukehren.

Außerdem wird vor der ersten Änderung eines KI-Agenten nach längerer Pause eine Version gespeichert, sodass du auch seine Änderungen hier rückgängig machen kannst (siehe [KI-Mitarbeitende](./ai-collaborators.md)).

## Versionen vergleichen

Vergleiche zwei beliebige Versionen, um genau zu sehen, was sich geändert hat: welche Folien hinzugefügt oder entfernt wurden und welche Elemente verschoben, in der Größe geändert oder inhaltlich bearbeitet wurden.

## Den Vergleich öffnen

Es gibt zwei Wege, Versionen zu vergleichen:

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

Die Vergleichsansicht ist ein zweigeteiltes Dialogfenster:

### Folienliste (linker Bereich)

Jede Folie deiner Präsentation erscheint mit einem farbigen Statuspunkt:

| Farbe | Bedeutung |
|-------|---------|
| Grün | Folie wurde hinzugefügt (neu in der aktuellen Version) |
| Rot | Folie wurde entfernt (nur in der alten Version vorhanden) |
| Gelb | Folie wurde geändert (Elemente oder Eigenschaften geändert) |
| Grau | Folie ist unverändert |

Die Kopfzeile zeigt eine Zusammenfassung: Anzahl der hinzugefügten, entfernten und geänderten Folien.

Klicke in der Liste auf eine Folie, um ihre Details im rechten Bereich zu sehen.

### Detailbereich (rechts)

Für **geänderte Folien** zeigt der Bereich zwei Abschnitte:

**Folieneigenschaften** – Änderungen an der Folie selbst (Hintergrundfarbe, Sprechernotizen, Übergang, Abschnittsbezeichnung).

**Elementänderungen** – eine Liste aller Elemente, die hinzugefügt, entfernt oder geändert wurden. Jeder Eintrag zeigt:

- Ein Symbol für die Art der Änderung (Verschieben, Größe ändern, Inhalt bearbeiten, Stil ändern)
- Den Elementtyp (Text, Bild, Form usw.)
- Ein Status-Badge

Klicke auf eine Zeile mit einer Elementänderung, um sie aufzuklappen und die einzelnen Eigenschaftsunterschiede zu sehen, zum Beispiel:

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
| **moved** | Position (x, y) geändert | Element an eine neue Stelle gezogen |
| **resized** | Abmessungen (Breite, Höhe) geändert | Bild breiter gezogen |
| **content-changed** | Inhalt des Elements wurde bearbeitet | Text geändert, Bildquelle ausgetauscht |
| **style-changed** | Visuelle Eigenschaften geändert | Deckkraft, Füllfarbe, Eckenradius |

Wurde ein Element sowohl verschoben als auch in der Größe geändert, erscheint es als „moved“ (die bedeutendste räumliche Änderung). Inhaltsänderungen haben Vorrang vor Stiländerungen.

## So funktioniert die Zuordnung

Der Vergleich ordnet Folien und Elemente anhand ihrer internen IDs zu, nicht nach Position oder Inhalt. Das bedeutet:

- **Folien umsortieren** zählt nicht als Änderung – der Vergleich erkennt, dass Folie 3 an Position 1 verschoben wurde.
- **Elemente umsortieren** (in den Vordergrund / in den Hintergrund) ändert `zIndex` und erscheint als Stiländerung.
- **Folie duplizieren** erzeugt eine neue Folie mit neuen IDs, daher erscheint sie als „added“ (nicht als „geänderte Kopie von“).

::: tip
Kleine Gleitkomma-Abweichungen in der Position (unter 0,5px) werden ignoriert, um Rauschen durch Rundungen beim Ziehen zu vermeiden.
:::

## Tipps

- **Schnelle Prüfung nach größeren Änderungen**: Speichere einen Snapshot, nimm deine Änderungen vor und vergleiche dann, um vor dem Präsentieren alles durchzusehen.
- **Änderungen von Teammitgliedern prüfen**: Wenn jemand in dein gemeinsames GitHub-Repo pusht, hol dir den Git-Verlauf und vergleiche den Commit mit deiner lokalen Version.
- **Fehler aufspüren**: Wenn eine Präsentation nach dem Wiederherstellen aus einem Backup anders aussieht, vergleiche, um zu sehen, welche Elemente sich verschoben haben.
