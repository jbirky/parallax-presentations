---
source: 692eeb26904e
---

# KI-Mitarbeiter

Gib einer KI-Chat-App wie Claude oder ChatGPT einen Link zu einer deiner Präsentationen, und die KI arbeitet daran mit dir, während du mit ihr sprichst: „Was fehlt in diesem Vortrag?“, „Mach aus meiner Gliederung Folien“, „Straff Folie 4“. Sie erscheint in der Präsentation wie ein weiterer Bearbeiter, und ihre Änderungen werden sichtbar, sobald sie sie vornimmt. KI-Mitarbeiter-Links gehören zur Cloud-Version von Parallax.

## Einen Link erstellen

1. Öffne die Präsentation und klicke oben rechts neben **Präsentieren** auf **Teilen**.
2. Wähle **KI-Mitarbeiter-Link…**.
3. Gib dem Link einen Namen, etwa „Claude“, und wähle, wie lange er gilt: 7, 30 oder 90 Tage oder unbegrenzt.
4. Klicke auf **Link erstellen** und dann auf **Kopieren**.

Der Link wird nur einmal angezeigt. Wenn du ihn verlierst, erstelle einen neuen und widerrufe den alten.

## Den Link in deiner KI-App hinzufügen

| App | Wo der Link hinkommt |
|-----|---------------------|
| Claude (claude.ai und Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Füge den Link ein und wähle **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (im Web) | **Plugins › + › Add custom MCP server**. Füge den Link als **Server URL** ein, wähle **No authentication** und lege ihn als Plugin an. |
| Andere Apps | Jede App, die einen entfernten MCP-Server über seine URL ohne Authentifizierung einbindet. |

Ein paar Dinge, die du wissen solltest:

- Der kostenlose Plan von Claude erlaubt einen eigenen Connector, also eine Präsentation gleichzeitig.
- In den Plänen Claude Team und Enterprise kann nur ein Owner Connectors hinzufügen, und sie gelten dann für alle in der Organisation. Füge Links stattdessen in einem persönlichen Konto hinzu.
- Auch im kostenlosen Plan von ChatGPT kannst du einen Link als Plugin hinzufügen. Tippe **@** und wähle das Plugin in jeder Nachricht, in der es genutzt werden soll. In Business- und Enterprise-Workspaces können nur Admins Plugins hinzufügen.
- Fügst du den Link stattdessen in eine Chatnachricht ein, öffnet er eine Seite mit der Präsentation als Text, die die KI lesen, über die sie sich aber nicht verbinden kann.

## Was die KI kann

Sobald der Link hinzugefügt ist, hat die KI Werkzeuge, um die Präsentation zu lesen und zu ändern:

| Werkzeug | Was es tut |
|------|--------------|
| `get_deck` | Liest die Gliederung: Nummer, Titel, Layout und Minuten jeder Folie, was darauf ist, sowie ihre Gliederungs- und Sprechernotizen in Kurzform |
| `get_slide` | Liest eine Folie vollständig: jedes Element mit Position und Größe, seinem Text, was ein Klick darauf bewirkt, und Warnungen zu allem, was über die Folienränder hinausragt oder sich überlappt |
| `get_theme` | Liest das Design: seine Farben, Schriften und Textstile, das Stylesheet der Präsentation samt ausgelassener Regeln und was ein Stylesheet ansprechen kann |
| `render_slide` | Sieht eine Folie als Bild, so wie sie beim Präsentieren mit allen Schritten aussieht, um zu prüfen, wie die Änderungen geworden sind |
| `render_deck` | Sieht alle Folien gleichzeitig, klein und nummeriert, um eine ganze Präsentation auf einen Blick zu prüfen |
| `check_deck` | Listet Probleme auf allen Folien auf, ohne sie zu zeichnen: Text über den Rändern oder überlappend, Folien ohne Titel oder mit zu vielen Wörtern, kleiner Text, Bilder ohne Alternativtext, fehlende Zitate, Sprechernotizen und Minuten |
| `show_deck` | Zeigt dir die Präsentation live im Chat, in Apps, die das können (siehe unten); anderswo gibt es dir einen Link, um sie im Editor zu öffnen |
| `list_datasets` | Liest die mit der Präsentation verknüpften Datensätze (**Werkzeuge › Datensätze…**): ihre Spalten, Größen und ersten Zeilen |
| `add_slide`, `update_slide` | Fügt eine Folie in einem Layout hinzu oder ändert eine: ihr Layout, Titel, Untertitel und Fließtext, Sprechernotizen, Minuten und Hintergrund |
| `move_slide`, `delete_slide` | Verschiebt oder löscht eine Folie |
| `add_element`, `update_element`, `delete_element` | Fügt ein Textfeld, eine Form, einen Graphen, eine Gleichung, eine Tabelle, einen Codeblock, ein LaTeX- oder TikZ-Bild, eine Zeitleiste, eine Publikumsumfrage, eine HTML-Einbettung oder ein Schaubild hinzu; verschiebt, skaliert oder löscht beliebige Elemente; ändert den Inhalt eines Elements |
| `add_image`, `request_upload` | Fügt ein Bild mit Alternativtext hinzu: von einer öffentlichen Webadresse, als kleine selbst erstellte Datei oder aus einer Datei, die an eine einmalige Upload-Adresse gesendet wird (Claude Code sendet sie mit `curl`). Bilder werden bei den Uploads der Präsentation gespeichert, im Speicher ihres Eigentümers. Eine auf demselben Weg gesendete Datendatei wird zu einem Datensatz |
| `add_dataset` | Fügt Daten (CSV, TSV oder JSON) als einen deiner Datensätze hinzu, verknüpft mit der Präsentation, damit ihre Graphen sie darstellen können. Es ersetzt nie einen deiner Datensätze: Ein bereits verwendeter Name bekommt `_2` |
| `get_element_guide` | Liest nach, wie ein Graph oder Schaubild beschrieben wird: seine Felder, Vorlagen und ein Beispiel |
| `update_outline` | Ändert die Gliederungsnotizen, Minuten und den Abschnitt einer Folie, nie das, was auf der Folie steht |
| `update_deck` | Ändert Titel, Design, Schrift, Textstile (die Größe von Titeln, Überschriften und Fließtext sowie Schrift und Stärke der Überschriften), die eigenen Farben und das Stylesheet der Präsentation (wie sie die Tabs „Anpassen“ und „CSS“ im Designs-Panel festlegen), Übergang und Vortragsdauer |
| `import_beamer` | Macht aus LaTeX-Beamer-Quelltext Folien, wie **Datei › Importieren › LaTeX Beamer…**, mit den darin zitierten Quellen |
| `apply_edits` | Führt mehrere dieser Änderungen auf einmal aus, alle oder keine |

Die KI füllt Folien über ihre Layouts, sodass ihr Text an den Stellen des Layouts steht und sich passend verkleinert. Sie schreibt Markdown, mit `$…$` für Mathe und `[@key]` für Zitate. Was du beim Präsentieren gezeichnet hast und deine Probedurchläufe werden nie gelesen oder geändert.

Neben Text kann die KI Graphen (2D und 3D, Schieberegler, Vektorfelder und Daten aus deinen Datensätzen), Gleichungen mit beschrifteten Teilen, Tabellen, Code, LaTeX- und TikZ-Bilder, Zeitleisten, Bildbetrachter (Deep Zoom und Vergleich), HTML-Einbettungen mit eigenem JavaScript (etwa ein JSXGraph- oder D3-Plot), Schaltplan-, Feynman-, Logik-, Freikörper-, Venn-, Timing-, Strahlen-, Geometrie- und neuronale-Netz-Schaubilder, Gantt-Diagramme, Notensatz, das Periodensystem und Kugelflächenfunktionen hinzufügen und ändern. Ihre Graphen und Schaubilder werden so geprüft, wie ihre Editoren sie prüfen, sodass ein Fehler abgefangen wird, bevor er auf die Folie gelangt, und sie kann sich eine Folie ansehen, um zu sehen, wie sie geworden ist. Schaubilder beginnen oft mit denselben Vorlagen, die auch ihre Editoren anbieten.

Eine HTML-Einbettung, die die KI schreibt, läuft getrennt vom Rest der Präsentation, genau wie eine, die du selbst einfügst. Sie kann Bilder hinzufügen, aber keine Videos, Moleküle oder Plugins; diese beschreibt sie, und du fügst sie hinzu. Verschieben und skalieren kann sie sie aber. Wenn sie ein Textfeld ändert, ersetzt sie den gesamten Text darin, sodass von Hand gesetzte Farben und Größen darin verloren gehen.

## Ihr bei der Arbeit zusehen

Während die KI arbeitet, erscheint sie bei den Avataren oben im Editor, unter dem Namen des Links mit einem Bot-Symbol, auf der Folie, an der sie gerade arbeitet. Klicke darauf, um zu dieser Folie zu springen. Die Elemente, die sie gerade geändert hat, sind mit ihrem Namen umrandet. Zwei Minuten, nachdem sie aufgehört hat, verschwindet sie aus den Avataren.

Ihre Änderungen erreichen sofort jede geöffnete Kopie der Präsentation, wie die anderer Bearbeiter auch.

Du kannst auch im Chat zusehen. In Apps, die MCP Apps anzeigen, darunter claude.ai und ChatGPT, öffnet `show_deck` die Präsentation in einem Viewer unter der Nachricht der KI. Wenige Sekunden nach jeder Änderung lädt der Viewer neu, auf der Folie, die die KI geändert hat. Deaktiviere **Änderungen folgen**, um auf deiner aktuellen Folie zu bleiben. Die KI erfährt, welche Folie du dir ansiehst, sodass sich „kürze diesen Titel“ auf diese Folie bezieht. **Im Editor öffnen** öffnet die Präsentation in Parallax, und **Vollbild** füllt das Chatfenster, sofern die App das erlaubt. Der Viewer zeigt die Präsentation so, wie sie präsentiert wird, über einen Link, der nach einer halben Stunde abläuft; er holt sich selbst einen neuen. Wird der Link widerrufen, folgt er keinen Änderungen mehr.

Manche Apps lassen den Viewer keine Seiten von parallax-presentations.com im Chat anzeigen; Claude tut das bei den meisten selbst hinzugefügten Connectors nicht. Dort zeichnet der Viewer die Präsentation selbst, aus denselben Dateien. Elemente, die eine andere Seite in einem Rahmen anzeigen, etwa Plugins und eingebettete Websites, bleiben dort leer; **Im Editor öffnen** zeigt sie an.

- **Eine Sitzung rückgängig machen.** Vor der ersten Änderung der KI nach einer halben Stunde ohne Änderungen wird eine Version namens „Before Claude's edits“ (mit dem Namen des Links) gespeichert. Um die Sitzung rückgängig zu machen, stelle diese Version im **Verlauf** wieder her. Jede Präsentation behält die fünf neuesten dieser Versionen.
- **Woran du gerade schreibst, gehört dir.** Die KI kann kein Textfeld ändern, in dem du gerade tippst, und kein Element, dessen Editor du geöffnet hast. Sie erfährt, wer es gerade bearbeitet, und kann warten oder an etwas anderem arbeiten.

## Links verwalten

Wähle erneut **Teilen › KI-Mitarbeiter-Link…**, um alle Links zur Präsentation zu sehen, wann jeder abläuft und wann er zuletzt verwendet wurde.

| Ziel | So geht’s |
|----|---------|
| Einen Link um 30 Tage verlängern | Klicke auf seine Schaltfläche zum Verlängern. Der Link bleibt derselbe. |
| Einen Link deaktivieren | Klicke auf seine Schaltfläche zum Widerrufen. Die KI-App verliert sofort den Zugriff. |

Eine Präsentation kann bis zu 10 Links haben. Nur der Eigentümer kann sie erstellen, verlängern oder widerrufen; Bearbeiter sehen sie nicht.

## Links privat halten

Wer einen Link hat, kann die Präsentation darüber lesen und ändern, also behandle ihn wie ein Passwort. Füge ihn nirgends öffentlich ein und widerrufe ihn, wenn du fertig bist. Links, die ablaufen, sind die sicherere Wahl.

Wenn eine KI-App meldet, dass der Link nicht funktioniert, wurde er widerrufen, ist abgelaufen oder die Präsentation wurde gelöscht. Erstelle einen neuen.
