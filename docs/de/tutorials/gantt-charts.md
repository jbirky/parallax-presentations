---
source: f638497da314
---

# Gantt-Diagramme

Zeichne einen Zeitplan aus ein paar Zeilen Text: Aufgaben als Balken auf einer Zeitachse, in Abschnitte gruppiert, mit Meilensteinen, Pfeilen von jeder Aufgabe zu denen, die auf sie warten, Fortschritt und einer Linie für heute. Geschrieben wird in der Gantt-Syntax von [Mermaid](https://mermaid.js.org/syntax/gantt.html), sodass du ein Diagramm aus einer README oder deinen Notizen einfach so einfügen kannst. Während du präsentierst, kann das Diagramm Aufgabe für Aufgabe oder Abschnitt für Abschnitt wachsen.

## Ein Diagramm erstellen

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **Gantt-Diagramm**.
2. Der Editor öffnet sich mit einem Beobachtungsjahr: ein Antrag, zwei Beobachtungskampagnen, die Auswertung und ein Paper. Bearbeite den Text links oder wähle unter **Beginnen mit…** ein anderes Diagramm: ein dreijähriges Förderprojekt in Monaten, einen Promotionszeitplan, ein Software-Release, die Phasen einer Raumfahrtmission oder ein Semester nach Wochen.
3. Klicke auf **Einfügen**.

Das Diagramm wird beim Tippen neu gezeichnet. Kann eine Zeile nicht gelesen werden, zeigt das Feld unter dem Text, welche Zeile es ist und warum.

Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Gantt-Diagramm bearbeiten…**.

## Aufgaben schreiben

Eine Aufgabe pro Zeile: ihr Name, ein Doppelpunkt, dann wann sie stattfindet:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

Nach dem Doppelpunkt folgen der Reihe nach:

- **Tags**, falls vorhanden: `done` (blasser dargestellt), `active` (umrandet), `crit` (rot, für den kritischen Pfad), `milestone` (eine Raute).
- **Eine ID**, wenn andere Aufgaben auf diese verweisen sollen.
- **Ein Start**: ein Datum, `after id` (sie beginnt, wenn diese Aufgabe endet; mit mehreren IDs wartet sie auf die letzte davon) oder nichts, dann beginnt sie, wenn die Aufgabe darüber endet.
- **Ein Ende**: ein Datum, eine Dauer (`3d`, `2w`, `4mo`, `1y`) oder `until id` (sie endet, wenn diese Aufgabe beginnt).
- **Fortschritt**, wenn du möchtest: `40%` am Ende füllt diesen Anteil des Balkens.

| Du schreibst | Du bekommst |
|---|---|
| `Task : 2027-01-04, 3w` | Beginnt am 4. Januar, dauert drei Wochen |
| `Task : a1, 2027-01-04, 2027-02-01` | Heißt a1, vom 4. Januar bis 1. Februar |
| `Task : after a1, 2w` | Zwei Wochen ab dem Ende von a1, mit einem Pfeil von a1 |
| `Task : 2w` | Zwei Wochen ab dem Ende der Aufgabe darüber |
| `Launch : milestone, after a1, 0d` | Eine Raute, wo a1 endet |

Wie in Mermaid ist ein Ende, das ein Datum ist, der erste Tag *nach* der Aufgabe: `2027-01-04, 2027-01-06` sind zwei Tage. Schreib `inclusiveEndDates` in eine eigene Zeile, damit auch der letzte Tag mitzählt.

Der Name einer Aufgabe darf einen Doppelpunkt enthalten (`Phase A: concept :a, 2024-01-01, 18mo`); der letzte Doppelpunkt der Zeile leitet die Zeitangabe ein.

### Weitere Zeilen

- `title Text` setzt einen Titel über das Diagramm.
- `section Name` beginnt einen Abschnitt. Jeder Abschnitt bekommt eine Farbe und eine Kopfzeile.
- `dateFormat` legt fest, wie Daten geschrieben werden: `YYYY-MM-DD` (Standard), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM` und so weiter. `2027-01-04` wird immer verstanden.
- `today 2027-03-15` zeichnet eine gestrichelte Linie mit der Beschriftung „Heute“; `marker 2027-06-01 Proposal due` zeichnet eine mit deiner Beschriftung. Bis zu 12.
- Mermaids `gantt`-Zeile, `axisFormat`, `excludes` und Ähnliches werden übersprungen, damit eingefügte Diagramme trotzdem funktionieren.

### Monate, Quartale und Jahre ohne Datum

Förderanträge und Kurspläne rechnen in Monaten oder Wochen, nicht in Daten. Schreib `dateFormat number` und gib jeder Aufgabe einen Start und eine Länge in Einheiten, ab 0 gezählt:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` beschriftet die Achse, und `group 12 Year` fügt darüber eine Zeile hinzu, die die Monate zu Year 1, Year 2 und so weiter zusammenfasst. Die Achse nummeriert die Einheiten ab 1, eine Aufgabe bei `0, 9` füllt also die Monate 1 bis 9.

## Aussehen

- **Farben**: für eine dunkle oder eine helle Folie. Ein neues Diagramm passt sich der Folie an, auf der es liegt.
- **Aufgabennamen**: in einer Spalte links oder an den Balken (im Balken, wenn er passt, sonst direkt dahinter), was mehr Platz für die Zeit lässt.
- **Pfeile**: von jeder Aufgabe zu denen, die `after` ihr beginnen. Entferne das Häkchen, um sie auszublenden.

Die Achse wählt ihren Maßstab selbst danach, wie lange das Diagramm läuft: Tage unter Monaten, Wochen unter Monaten, Monate unter Jahren, Quartale unter Jahren oder Jahre.

## Schritt für Schritt aufdecken

Wähle im Editor unter **Schritte** die Option **Nach Aufgabe** oder **Nach Abschnitt**. Jeder Klick lässt dann den Balken der nächsten Aufgabe (oder den nächsten Abschnitt) von seinem Start aus wachsen, in der Reihenfolge, in der sie geschrieben sind. Pfeile erscheinen mit der späteren der beiden Aufgaben, die sie verbinden. Markierungen sind von Anfang an zu sehen. **Frühere Schritte abblenden** dimmt, was schon angezeigt wird.

Klicke auf **Aufbau-Vorschau**, um die Schritte so durchzugehen, wie die Folie beim Präsentieren abläuft (→ und ←). **Erster Schritt bei Folienschritt** im rechten Bereich ordnet die Schritte zwischen den anderen Animationen der Folie ein.

Auf der Arbeitsfläche sind immer alle Aufgaben zu sehen. In einem PDF bekommt jeder Schritt eine eigene Seite.

## Herauskopieren

- **Mermaid kopieren** im rechten Bereich oder im Editor kopiert das Diagramm als Mermaid-Block für GitHub, GitLab oder Obsidian. Weggelassen wird, was Mermaid nicht liest: Markierungen, Fortschritt, `units` und `group`. Ein Diagramm in reinen Einheiten (`dateFormat number`) lässt sich in Mermaid nicht zeichnen.
- **SVG** im Editor kopiert die Zeichnung als Text einer SVG-Datei.
- Der Export als **PowerPoint (.pptx)** setzt das Diagramm als Bild auf seine Folie.
