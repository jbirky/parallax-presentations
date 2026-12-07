---
source: 39bff68efd5d
---

# Scrollende Folien

Eine Folie ist normalerweise ein Bildschirm groß. Gib ihr eine höhere oder breitere Arbeitsfläche, und sie wird zur scrollenden Folie: Das Publikum sieht jeweils einen Bildschirm, und du scrollst durch den Rest, bevor du weitermachst, nach unten oder seitwärts. Nach unten scrollen eignet sich für alles, was zu lang für einen Bildschirm ist, aber nicht auf mehrere Folien verteilt werden sollte, etwa eine Herleitung, eine hohe Abbildung oder einen Code-Durchgang. Seitwärts scrollen eignet sich für eine Zeitleiste, ein breites Panorama oder einen Ablauf, der von links nach rechts gelesen wird.

## Eine Folie scrollbar machen

1. Klicke auf eine leere Stelle der Arbeitsfläche, sodass kein Element ausgewählt ist.
2. Öffne im Inspektor rechts den Tab **Folie**, dann **Erweitert** und dann **Scrollen**.
3. Wähle **↓ Nach unten** oder **→ Seitwärts**.
4. Leg fest, wie lang die Arbeitsfläche ist: **1.5×**, **2×** oder **3×** der Bildschirm, oder gib eine Höhe (bzw. Breite) in Pixeln ein und drück `Enter` (bis zu 8 Bildschirme).

Die Arbeitsfläche wächst auf die neue Größe und wird so verkleinert, dass sie hineinpasst. Eine gestrichelte Linie markiert, wo jeder Bildschirm endet, beschriftet mit **Bildschirm 2**, **Bildschirm 3** und so weiter, und die Folie zeigt auf der Arbeitsfläche ein Abzeichen **SCROLLEN ↓ 2×** oder **SCROLLEN → 2×** und auf ihrer Miniatur **⇕ 2×** oder **↔ 2×**. Platziere Elemente beliebig darauf.

Eine Folie scrollt immer nur in eine Richtung. Wechselst du zwischen **Nach unten** und **Seitwärts**, bleibt die Anzahl der Bildschirme erhalten, die Elemente bleiben aber, wo sie sind. Elemente auf einem späteren Bildschirm landen dann außerhalb der Arbeitsfläche, bis du sie verschiebst oder zurückwechselst.

Wähle **Aus**, um zu einem Bildschirm zurückzukehren. Elemente jenseits des ersten Bildschirms behalten ihre Position, es geht also nichts verloren; sie sind nur nicht sichtbar, bis die Arbeitsfläche wieder lang ist, und der Abschnitt **Scrollen** zeigt an, wie viele es sind.

Ein Verlaufs- oder Bildhintergrund bedeckt die ganze Arbeitsfläche und scrollt mit, so wie er im Editor aussieht. Fußzeile und Seitenzahl bleiben am unteren Rand des Bildschirms.

## Ein Element anheften

Ein angeheftetes Element bleibt auf dem Bildschirm, während alles andere daran vorbeiscrollt, etwa ein Titel, der stehen bleibt, oder eine Abbildung, auf die sich eine Textspalte bezieht.

1. Wähle das Element aus.
2. Setze im Bereich **Eigenschaften** ein Häkchen bei **Beim Scrollen anheften**. Die Option erscheint nur auf einer scrollenden Folie.

Ein angeheftetes Element wird relativ zum Bildschirm statt zur Arbeitsfläche positioniert, liegt also innerhalb des ersten Bildschirms, und zeigt im Editor die Beschriftung **ANGEHEFTET**.

## Präsentieren

Eine scrollende Folie scrollst du mit dem Mausrad, dem Trackpad oder dem Finger. Die Tasten scrollen sie nicht: `→`, `Space` und `Page Down` gehen zur nächsten Folie (oder zeigen das nächste Fragment), und `←` und `Page Up` gehen zurück, wie auf jeder Folie. So wechselt ein Presenter immer die Folie.

| Eingabe | Auf einer Folie, die nach unten scrollt | Auf einer Folie, die seitwärts scrollt |
|-------|------------------------------|----------------------------------|
| Mausrad, Trackpad | Scrollt die Folie, auch über HTML- und p5-Einbettungen, es sei denn, die Einbettung nutzt das Mausrad selbst (etwa ein zoombarer Plot) | Scrollt die Folie seitwärts: Ein normales Mausrad nach oben und unten funktioniert auch |
| Touch | Ziehen nach oben und unten scrollt die Folie; seitliches Wischen wechselt die Folie | Seitliches Wischen scrollt die Folie; ein Wischen am Ende geht zur nächsten Folie, eines am Anfang zurück |
| Tasten | Wechseln die Folie und zeigen Fragmente, wie auf jeder Folie | Wechseln die Folie und zeigen Fragmente, wie auf jeder Folie |

Kommst du von der vorherigen Folie auf eine scrollende Folie, beginnt sie am Anfang. Gehst du von der nächsten Folie zu ihr zurück, ist sie dort, wo du sie verlassen hast. Eine schmale Leiste am rechten Rand (bzw. am unteren Rand bei einer seitwärts scrollenden Folie) zeigt, wie weit du bist.

**Fragmente** erscheinen mit den Tasten nacheinander, wie auf jeder Folie. Ein Fragment, das außerhalb des sichtbaren Bereichs erscheint, wird ins Bild gescrollt.

**Zeichnen auf der Folie** während der Präsentation legt die Tinte auf die Arbeitsfläche, sodass sie mit dem Markierten scrollt. Mit aktivem Stift scrollt das Mausrad weiterhin die Folie, und sobald du mit einem Eingabestift gezeichnet hast, scrollt auch ein Finger, den du in Scrollrichtung ziehst, die Folie.

Freigabelinks, die Live-Ansicht und exportierte HTML-Dateien scrollen genauso. In einer Live-Sitzung scrollt jede Person für sich; deine Scrollposition wird nicht übertragen.

## Exportieren

- **PDF** erzeugt eine Seite pro Bildschirm, mit allen Fragmenten der Folie eingeblendet, angehefteten Elementen auf jeder Seite und derselben Seitenzahl auf jeder Seite.
- **PowerPoint** erzeugt auf die gleiche Weise eine Folie pro Bildschirm, mit den Sprechernotizen auf der ersten.
