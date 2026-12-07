---
source: b7dcd62db6c5
---

# Balken-, Linien-, Wasserfall- und Kreisdiagramme

Stelle ein paar Zahlen grafisch dar, ohne die Folie zu verlassen: Tippe eine kleine Tabelle oder füge die Zellen aus einer Tabellenkalkulation ein, und Parallax zeichnet daraus Balken, Linien, einen Wasserfall oder ein Kreisdiagramm. Jede Diagrammart hat ihr eigenes Werkzeug unter **Diagramme** in der Werkzeugleiste, und alle nehmen dieselbe Art von Tabelle entgegen. Während du präsentierst, kann sich ein Diagramm schrittweise aufbauen: eine Kategorie, ein Punkt, ein Segment oder eine Reihe nach der anderen.

Für Zahlen entlang einer x-Achse (Messwerte, die Zeilen eines Datensatzes, eine Funktion) nimmst du stattdessen einen [Graphen](./graphs.md).

## Balkendiagramme

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **Balkendiagramm**.
2. Der Editor öffnet sich mit einem Beispiel: Teleskopstunden pro Instrument über vier Semester. Bearbeite die Tabelle links oder wähle unter **Beginnen mit…** ein anderes Beispiel: gruppierte Säulen aus einer Umfrage, die Antworten einer Umfrage als 100-%-Balken oder eine einzelne Reihe als Säulen.
3. Klicke auf **Einfügen**.

Das Diagramm wird beim Tippen neu gezeichnet. Kann die Tabelle nicht gelesen werden, steht im Feld darunter, warum. Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Balkendiagramm bearbeiten…**.

### Die Tabelle

Die erste Zeile ist die Kopfzeile: ein Name für die Kategorien, dann ein Name für jede Reihe. Jede weitere Zeile ist eine Kategorie: ihr Name, dann ihre Werte.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Trenne die Zellen mit Kommas oder mit Tabs (aus einer Tabellenkalkulation kopierte Zellen kommen mit Tabs). Setze einen Namen, der ein Komma enthält, in Anführungszeichen.
- Zahlen kannst du so schreiben, wie du sie sonst auch schreibst: `$1,200`, `45%`, `−3`. Eine leere Zelle ist 0.
- Eine Spalte namens **Note** oder jede Spalte mit Wörtern wird zu einer Textzeile unter der Summe jeder Kategorie, in der Akzentfarbe.

Zeilen über der Kopfzeile legen den Rest fest:

| Zeile | Was sie bewirkt |
| --- | --- |
| `title Text` | Ein Titel über dem Diagramm. |
| `format $0.00` | Wie die Zahlen angezeigt werden: was vor der Zahl steht, wie viele Nachkommastellen, was danach kommt (`0%`, `0.0 kg`, `$#,##0` mit Tausendertrennzeichen). Ohne diese Zeile zeigen die Werte so viele Nachkommastellen wie in der Tabelle, höchstens zwei. |
| `colors #2B5CFF, #EE2B2B` | Die Farben der Reihen, der Reihe nach. Die übrigen kommen aus der Palette des Diagramms. |
| `max 1` | Wo die Werteachse mindestens endet, damit mehrere Diagramme dieselbe Skala nutzen können. |

### Das Aussehen

Im rechten Bereich:

- **Farben**: für eine dunkle oder eine helle Folie.
- **Balken**: **Waagerecht** (je eine Zeile, Namen links, wie im Beispiel oben) oder **Senkrecht** (Säulen). Bei mehreren Reihen setzt **Gestapelt** sie aneinander, **Nebeneinander** gibt jeder ihren eigenen Balken, und **100%** macht alle Balken gleich lang und zeigt ihre Teile als Anteile daran (wobei jeder Anteil in seinem Teil steht, wenn er hineinpasst).
- **Summen an den Enden, mit den Notizen**: die Summe jedes Stapels und seine Notiz (bei Nebeneinander: der Wert jedes Balkens).
- **Eine Legende der Reihen**, oben.

Negative Werte zeigen von null aus in die andere Richtung.

## Liniendiagramme

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **Liniendiagramm**.
2. Der Editor öffnet sich mit Veröffentlichungen pro Jahr in drei Fachgebieten, jede Linie an ihrem Ende beschriftet. **Beginnen mit…** bietet außerdem eine einzelne Linie mit Fläche und einem Wert an jedem Punkt.
3. Klicke auf **Einfügen**.

Die Tabelle ist die eines Balkendiagramms: die Kategorien (Jahre, Monate, Bedingungen) in der ersten Spalte untereinander und eine Spalte für jede Linie. Die Kategorien werden in der Reihenfolge der Tabelle gleichmäßig verteilt. Lass eine Zelle leer, um eine Lücke in der Linie zu erhalten. Die Werteachse beginnt bei null, es sei denn, alle Werte liegen deutlich darüber.

Im rechten Bereich zeigt **Linien** den letzten Wert jeder Linie an ihrem Ende (bei mehreren Linien mit ihrem Namen), den Wert jedes Punkts oder nichts. **Fläche unter den Linien füllen** füllt den Bereich unter jeder Linie. **Eine Legende der Linien** zeigt ihre Namen stattdessen oben.

## Wasserfalldiagramme

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **Wasserfalldiagramm**.
2. Der Editor öffnet sich mit dem ersten Jahr einer Förderung, wie das Geld ausgegeben wird. **Beginnen mit…** bietet außerdem eine Zählung von einem Jahr zum nächsten, als waagerechte Balken.
3. Klicke auf **Einfügen**.

Die erste Zeile ist der Ausgangswert, gezeichnet als Summe ab null. Jede weitere Zeile ist eine Änderung: Positive Werte gehen nach oben, negative nach unten, und jeder Balken beginnt dort, wo der vorige endete, verbunden durch eine gestrichelte Linie. Schreib `=` als Wert einer Zeile für eine Zwischensumme.

```
title A grant's first year
format $#,##0
Item, Amount
Award, 500000
Salaries, -310000
Equipment, -60000
Travel, -25000
Left, =
```

Zunahmen sind grün, Abnahmen rot und Summen blau; eine `colors`-Zeile legt sie in dieser Reihenfolge fest. Im rechten Bereich wählst du Balken **Senkrecht** (Säulen, Standard) oder **Waagerecht**, ob die Änderung oder Summe jedes Balkens daneben steht (mit den Notizen) und eine Legende der Farben.

## Kreisdiagramme

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **Kreisdiagramm**.
2. Der Editor öffnet sich mit dem Budget einer Förderung. Bearbeite die Tabelle oder wähle **Ring, mit Summe** unter **Beginnen mit…**.
3. Klicke auf **Einfügen**.

Die Tabelle ist dieselbe wie bei einem Balkendiagramm, eine Zeile pro Segment:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

Ein Kreisdiagramm zeichnet die erste Spalte mit Zahlen; Werte von null oder weniger werden ausgelassen. Die Segmente beginnen oben und laufen im Uhrzeigersinn, in der Reihenfolge der Tabelle.

Im rechten Bereich zeigt **Segmente** den Prozentwert oder Wert jedes Segments darin an (wenn das Segment breit genug ist) oder nichts. **Ein Ring** schneidet die Mitte aus und schreibt die Summe hinein. **Eine Legende** listet die Segmente neben dem Kreis auf, jeweils mit Wert und Anteil.

## Schritte

Unter **Schritte** legst du fest, wie sich das Diagramm beim Präsentieren aufbaut:

- **Nach Kategorie** (Balkendiagramm): Die Balken jeder Kategorie wachsen mit einem Klick herein, zusammen mit ihrer Summe.
- **Nach Reihe** (Balkendiagramm mit mehreren Reihen): Die Balken jeder Reihe wachsen mit einem Klick herein, und ihr Eintrag in der Legende mit ihnen. Die Summen erscheinen mit der letzten Reihe.
- **Punkt für Punkt** (Liniendiagramm): Die Linien zeichnen sich mit jedem Klick bis zur nächsten Kategorie weiter. **Nach Linie** zeichnet eine ganze Linie pro Klick.
- **Nach Balken** (Wasserfall): Jeder Balken wächst mit einem Klick herein, zusammen mit seiner Beschriftung.
- **Nach Segment** (Kreisdiagramm): Jedes Segment öffnet sich mit einem Klick, zusammen mit seiner Zeile in der Legende.

**Frühere Schritte abblenden** dimmt, was davor kam. **Aufbau-Vorschau** oben geht die Schritte so durch, wie es die präsentierte Folie tun wird. Wähle das Diagramm aus, um im rechten Bereich festzulegen, bei welchem Folienschritt sein erster Schritt kommt.

## Kopieren

**Kopieren** im Editor liefert die Tabelle als CSV für eine Tabellenkalkulation oder das Diagramm als SVG-Bild. In einer PDF- oder PowerPoint-Datei ist das Diagramm ein Bild, so wie es beim Schritt der jeweiligen Seite aussieht.
