---
source: 69df1763a63a
---

# Text und Typografie

Diese Seite behandelt die Textwerkzeuge: Textfelder einfügen und bearbeiten, Formatierung, Text in sein Feld einpassen, Textstile für die ganze Präsentation, Links, Inline-Mathe, Textpfade und 3D-Text.

## Ein Textfeld einfügen

1. Klicke in der Werkzeugleiste auf **Textfeld** (oder wähle **Einfügen › Textfeld**).
2. Auf der Folie erscheint ein Textelement. Doppelklicke darauf, um zu tippen.
3. Drücke `Escape`, wenn du mit dem Bearbeiten fertig bist.

Du kannst ein Textfeld auch einmal anklicken, um es auszuwählen, und dann `Enter` oder `F2` drücken oder einfach lostippen, um es am Ende seines Texts zu bearbeiten.

## Text formatieren

Während du ein Textfeld bearbeitest, zeigt die Werkzeugleiste statt der Einfügewerkzeuge die Formatierungswerkzeuge; sobald du `Escape` drückst, kommen die Einfügewerkzeuge zurück. Mit ausgewähltem Text kannst du in der Werkzeugleiste:

- **Fett** / **Kursiv** / **Unterstrichen**
- **Schriftart**: aus über 30 integrierten Schriften wählen (Barlow, Inter, Playfair Display, Computer Modern usw.)
- **Schriftgröße**: eine eigene Größe eintippen oder aus der Liste wählen
- **Textfarbe**: auf das Farbfeld klicken, um die Farbauswahl zu öffnen
- **Ausrichtung**: links, zentriert oder rechts
- **Listen**: nummeriert oder als Aufzählung
- **Mehr**: Durchgestrichen, Inline-Code, Codeblöcke, Zitate, Bilder im Text, Schriftstärke und Zeilenabstand

::: tip
Du kannst Schriften, Größen und Farben im selben Textfeld mischen, indem du einzelne Wörter auswählst und ihnen unterschiedliche Stile gibst.
:::

### Tasten zum Formatieren

| Format | Tasten |
|---|---|
| Fett, kursiv, unterstrichen | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Durchgestrichen, hervorheben | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Überschrift 1, 2, 3, normaler Text | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Linksbündig, zentriert, rechtsbündig | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Aufzählung, nummerierte Liste | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Inline-Code, Codeblock, Zitat | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Link | `Ctrl+K` |

Auf dem Mac nimmst du `⌘` statt `Ctrl` und `⌥` statt `Alt`. In einer Liste rückt `Tab` einen Eintrag ein und `Shift+Tab` wieder aus. Du kannst diese Tasten ändern: siehe [Tastenkürzel](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Ein ganzes Textfeld formatieren

Klicke ein Textfeld einmal an, um es auszuwählen, ohne es zu bearbeiten. Die Werkzeugleiste zeigt dann die Formatierungswerkzeuge, und was du wählst, gilt für den ganzen Text darin: Schrift, Größe, Fett, Farbe, Ausrichtung, Listen und alles Weitere. `Ctrl+B`, `Ctrl+I` und `Ctrl+U` wirken genauso auf alle ausgewählten Textfelder. Klicke auf eine leere Stelle der Folie, um die Einfügewerkzeuge zurückzubekommen.

## Text in sein Feld einpassen

Im Tab **Format** des Inspektors legst du unter **Feld** fest, was passiert, wenn der Text länger ist als das Feld:

- **Feste Größe**: Feld und Text behalten ihre Größe; was nicht passt, wird abgeschnitten.
- **Text verkleinern**: Der Text wird kleiner, bis er passt, wie in PowerPoint und Google Slides. Platzhalter in Layouts sind so voreingestellt.
- **Feld vergrößern**: Das Feld wird höher, damit der Text hineinpasst.

## Links

Wähle Text aus und klicke in der Werkzeugleiste auf das **Link**-Symbol oder drücke `Ctrl+K`, um ihn mit einer Webseite oder einer anderen Folie zu verlinken. Links zu Webseiten öffnen sich beim Präsentieren in einem neuen Tab.

## Textstile für die ganze Präsentation

Um den Text aller Folien auf einmal zu ändern, öffne **Design** in der Werkzeugleiste (oder **Folie › Textstile…**) und wähle den Tab **Text**. Die Folie daneben zeigt jede Änderung, während du sie machst.

- **Größen**: Überschrift 1 (Abschnittsüberschriften), Überschrift 2 (die Folientitel in allen Layouts), Überschrift 3 und Fließtext, in Pixeln auf der 960 × 540 großen Folie. Überschriften behalten ihre Größe, wenn du den Fließtext änderst. Der Pfeil neben einer Größe setzt sie auf den Standard zurück.
- **Schriften**: die Schrift des Fließtexts (dieselbe Einstellung wie **Einstellungen › Schrift**) und eine eigene Schrift für Überschriften.
- **Stärke der Überschriften**: von Regular bis Black.

Text, dem du in der Werkzeugleiste eine eigene Größe oder Schrift gegeben hast, behält diese. Titel- und Textplatzhalter verkleinern ihren Text weiterhin, damit er in ihre Felder passt. Die Stile gelten auch für die präsentierte Fassung, geteilte Links und PDF-Exporte. **Größen und Überschriftenschrift zurücksetzen** stellt die Standards wieder her: 42 px für Fließtext, Überschriften mit 105, 67 und 55 px.

## Inline-Mathe

Du kannst LaTeX-Formeln direkt in den laufenden Text einfügen. Für abgesetzte Gleichungen und TikZ-Diagramme nimmst du stattdessen einen LaTeX-Block: siehe [LaTeX und Mathe](./using-latex.md).

1. Doppelklicke auf ein Textfeld, um in den Bearbeitungsmodus zu wechseln.
2. Tippe einen LaTeX-Ausdruck zwischen Dollarzeichen: `$E = mc^2$`
3. Drücke nach dem schließenden `$` die `Space`-Taste – der Ausdruck wird im Text dargestellt.
4. Um die Formel zu bearbeiten, klicke auf den dargestellten Ausdruck. Im rechten Bereich erscheint ein Formeleditor.

### Beispielausgabe

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Text auf einem Pfad

Mit einem Textpfad setzt du Text entlang einer gekrümmten Linie.

1. Öffne **Einfügen** in der Werkzeugleiste und klicke unter **Text** auf **Textpfad**.
2. Ein Textpfad-Element mit Standardtext auf einer Sinuswelle erscheint.
3. Doppelklicke darauf, um den Text zu bearbeiten.
4. Passe im Tab **Format** des Inspektors den **Pfadtyp** (Welle, Bogen, Kreis) und die **Amplitude** an.

## 3D-Text

3D-Text setzt Text auf eine Ebene, die du perspektivisch im Raum kippen kannst, wie ein Schild, das zum Publikum gedreht ist. Er kann flach sein oder extrudiert: Kopien des Texts liegen dahinter gestapelt, jede ein Stück weiter hinten und etwas dunkler. Er bleibt echter Text, in jeder Schrift der Präsentation, in einer einheitlichen Farbe, und sieht im Editor, beim Präsentieren und im PDF gleich aus. Beim Präsentieren bleibt er genau so gekippt, wie du ihn eingestellt hast.

1. Öffne **Einfügen** in der Werkzeugleiste und wähle unter **Text** den Eintrag **3D-Text**. Er beginnt flach und leicht gekippt.
2. Tippe deinen Text im rechten Bereich unter **Textinhalt** ein. Mit Enter beginnst du eine neue Zeile.
3. Zum Kippen doppelklickst du ihn auf der Folie. Sein Umriss wird cyanfarben, und eine Beschriftung zeigt seine Winkel. Zieh ihn: Nach links und rechts drehst du ihn, nach oben und unten neigst du ihn nach hinten oder zu dir. Drücke Esc oder klicke woanders hin, wenn du fertig bist. Außerhalb dieses Modus verschiebst du ihn wie gewohnt durch Ziehen.
4. Oder stell den Winkel im Bereich ein: **Vorne**, **Nach links drehen**, **Nach rechts drehen** und **Nach hinten neigen** sind Ausgangspunkte, mit den Schiebereglern **Drehen** und **Neigen** stellst du ihn genau ein. **Perspektive**: Niedrigere Werte wirken näher und dramatischer.
5. Wähle unter **Stil** zwischen **Flach** und **Extrudiert**. Extrudierter Text hat eine **Tiefe** sowie **Seiten** und **Seitenschattierung** für die Farbe seiner Extrusion, die auf der Seite sichtbar wird, die vom Publikum weggedreht ist.
6. Darunter stellst du Schrift, Größe, Stärke, Abstand und Ausrichtung ein. Ein **Schlagschatten** folgt den Buchstaben, nicht dem Rahmen des Elements.

Verwende extrudierten Text nur für Überschriften und kurze Sätze. Jedes Pixel Tiefe (bis zu 60) ist eine weitere Kopie des Texts, und das summiert sich bei langen Absätzen schnell.

Beim Export nach PowerPoint wird 3D-Text zu normalem, aufrechtem Text. Extrudierter Text bekommt einen harten Schatten in der Seitenfarbe, der in Richtung der Extrusion zeigt.
