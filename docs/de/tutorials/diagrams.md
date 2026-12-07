---
source: c458b0c9a219
---

# Schaubild-Editor

Mit dem Schaubild-Editor erstellst du Flussdiagramme, Systemschaubilder und andere schematische Darstellungen direkt in Parallax, ohne ein externes Werkzeug zu brauchen.

## Schaubild-Editor öffnen

1. Öffne **Schaubilder** in der Werkzeugleiste (oder **Einfügen › Schaubilder** in der Menüleiste).
2. Wähle **Einfaches Schaubild**.

Im selben Menü findest du die anderen Schaubild-Werkzeuge:

- **TikZ-Schaubild**, für Schaubilder, die du auch als TikZ-Code haben willst
- **Feynman-Diagramm** (siehe [Feynman-Diagramme](/tutorials/feynman-diagrams))
- **Schaltplan** (siehe [Schaltpläne](/tutorials/circuit-diagrams))
- **Logikschaltung** (siehe [Logikschaltungen](/tutorials/logic-diagrams))
- **Freikörperbild** (siehe [Freikörperbilder](/tutorials/free-body-diagrams))
- **Venn-Diagramm**, schattiert die Bereiche, die ein Mengenausdruck beschreibt (siehe [Venn-Diagramme](/tutorials/venn-diagrams))
- **Zeitdiagramm**, Signalverläufe und Registerfelder, gezeichnet mit WaveDrom (siehe [Zeitdiagramme](/tutorials/timing-diagrams))
- **Strahlengang**, Linsen, Spiegel, Prismen und Glas, wobei jeder Strahl verfolgt und das Bild ermittelt wird (siehe [Strahlengänge](/tutorials/ray-diagrams))
- **Neuronales Netz**, Schichten als Text geschrieben und als Blöcke, Tensoren, Neuronen oder Tabelle dargestellt, mit allen Formen und Parametern berechnet und Klicks, die bis zu einer einzelnen Einheit hineinzoomen (siehe [Neuronale Netze](/tutorials/neural-networks))
- **Balkendiagramm**, **Liniendiagramm**, **Wasserfalldiagramm** und **Kreisdiagramm**, die Werte der Kategorien eingetippt oder aus einer Tabellenkalkulation eingefügt (siehe [Diagramme](/tutorials/charts))
- **Gantt-Diagramm**, Aufgaben auf einer Zeitachse mit Meilensteinen und Abhängigkeiten, in der Gantt-Syntax von Mermaid (siehe [Gantt-Diagramme](/tutorials/gantt-charts))
- **Notensatz**, Notensysteme und Noten in ABC-Notation, Takt für Takt aufgebaut und abgespielt (siehe [Notensatz](/tutorials/music-notation))
- **Geometrie**, Konstruktionen mit Zirkel und Lineal, deren Punkte sich ziehen lassen (siehe [Geometrische Konstruktionen](/tutorials/geometry-constructions))
- **Molekül**, eine 3D-Struktur, die du beim Präsentieren drehen kannst (siehe [Moleküle](/tutorials/molecules))
- **Periodensystem**, zeigt die Details und Elektronen jedes Elements, sobald du darauf zeigst (siehe [Periodensystem](/tutorials/periodic-table))
- **Kugelflächenfunktionen**, dargestellt als Keulen, farbige Kugel, schwingende Form, Himmelskarte oder Tabelle, zum Drehen beim Präsentieren (siehe [Kugelflächenfunktionen](/tutorials/spherical-harmonics))

Der Schaubild-Editor öffnet sich als Vollbildfenster mit einer dunklen Zeichenfläche und einem Werkzeugbereich auf der linken Seite.

## Formen hinzufügen

1. Klicke links im Werkzeugbereich auf ein Formwerkzeug: **Rechteck**, **Abgerundetes Rechteck**, **Kreis** oder **Raute**.
2. Klicke irgendwo auf die Zeichenfläche, um die Form zu platzieren.
3. Nach dem Platzieren wechselt das Werkzeug automatisch zurück zu **Auswählen / Verschieben**.

## Beschriftungen hinzufügen

- **Doppelklicke** auf eine Form, um direkt auf der Zeichenfläche eine Beschriftung einzugeben.
- Oder wähle eine Form aus und tippe im Feld **Beschriftung** im linken Bereich.

Drücke Enter oder klicke daneben, um zu bestätigen.

## Formen mit Pfeilen verbinden

1. Klicke im linken Bereich auf das Werkzeug **Pfeil**.
2. Klicke auf die **Ausgangsform** (sie wird weiß hervorgehoben).
3. Klicke auf die **Zielform**.

Zwischen den beiden Formen wird ein Pfeil gezeichnet. Pfeile verbinden sich automatisch mit der nächstgelegenen Kante jeder Form und passen sich an, wenn du Formen verschiebst.

## Formen gestalten

Bevor du eine Form platzierst, wählst du im Bereich **Stil** die Farben:

- **Füllung** — die Hintergrundfarbe der Form (klicke auf die schraffierte Schaltfläche für keine Füllung)
- **Strich** — die Randfarbe der Form

Um eine vorhandene Form umzugestalten, wähle sie aus und klicke dann im Bereich Auswahl auf **Farben anwenden**.

## Formen verschieben und bearbeiten

- Klicke auf eine Form, um sie auszuwählen (weiße Hervorhebung)
- Ziehe sie, um sie zu verschieben
- Doppelklicke, um ihre Beschriftung zu bearbeiten
- Klicke im linken Bereich auf **Löschen**, um sie zu entfernen

## Schaubild einfügen

Klicke oben rechts auf **Schaubild einfügen**. Das Schaubild wird als SVG-Element auf der aktuellen Folie eingefügt. Du kannst es wie jedes andere Element in der Größe ändern und verschieben.

::: tip
Das exportierte SVG hat einen transparenten Hintergrund und passt deshalb zu jeder Hintergrundfarbe der Folie. Die Farben der Formen bleiben genau so erhalten, wie du sie festgelegt hast.
:::

## Anwendungsbeispiele

- Softwarearchitektur-Schaubilder
- Prozess-Flussdiagramme
- Entscheidungsbäume
- Netzwerktopologien
- Concept-Maps
