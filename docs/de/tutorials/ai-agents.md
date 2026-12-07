---
source: e8f725945a2a
---

# KI-Agenten: Claude und MCP

Ein KI-Agent kann in Parallax einen Vortrag erstellen, während du zusiehst: Er plant den Vortrag mit dir, fügt die Folien mit Schaubildern, Mathe und Sprechernotizen hinzu und sieht sich jede Folie an, die er geändert hat. Der Agent läuft in deiner eigenen KI-App mit deinem eigenen Abo. Parallax stellt ihm über einen MCP-Server die Werkzeuge bereit, um Präsentationen zu lesen und zu ändern. KI-Agenten sind Teil der Cloud-Version von Parallax.

Es gibt vier Wege, einen Agenten zu verbinden:

| Du nutzt | Verbinden mit | Der Agent arbeitet an |
|---------|--------------|--------------------|
| Claude: claude.ai, die Desktop-App, Cowork oder Claude Code | Dem Parallax-Plugin, per Anmeldung | Deinem ganzen Konto |
| ChatGPT oder eine andere MCP-App | Dem MCP-Server deines Kontos, `/mcp`, per Anmeldung | Deinem ganzen Konto |
| Einem Skript oder einem Agenten, der sich nicht anmelden kann | `/mcp` und einem KI-Zugriffstoken | Deinem ganzen Konto |
| Claude oder ChatGPT, für eine Präsentation | Einem [KI-Mitarbeiter-Link](./ai-collaborators.md) | Einer Präsentation |

Diese Anleitung richtet den ersten Weg ein und zeigt dann die anderen. Egal welchen du nutzt: Der Agent erscheint bei den Avataren der Präsentation, seine Änderungen werden sichtbar, während er sie macht, und bevor er beginnt, wird eine Version gespeichert. So kannst du seine Arbeit im **Verlauf** rückgängig machen.

## 1. Plugin hinzufügen

Das Plugin verbindet Claude mit deinem Konto und bringt ihm bei, wie ein Vortrag entsteht. Du meldest dich mit deinem Parallax-Konto an: Du musst kein Token erstellen oder einfügen.

### In claude.ai, der Desktop-App oder Cowork

1. Öffne **Customize › Plugins › Add › Add marketplace**, gib `jbirky/parallax-agent` ein und füge dann das Plugin **parallax** hinzu.
2. Klicke im Tab **Connectors** des Plugins auf **Connect**. Die Anmeldung von Parallax öffnet sich: Melde dich an und erlaube Claude dann, dein Konto zu nutzen.
3. Skills brauchen Codeausführung, die du unter **Settings › Capabilities** findest.

Ein Plugin, das du in claude.ai hinzufügst, erscheint auch in Claude Code.

### In Claude Code

Füge den Marketplace des Plugins hinzu und installiere das Plugin:

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Führe dann `/mcp` aus, wähle `plugin:parallax:parallax` und dann **Authenticate**. Die Anmeldung von Parallax öffnet sich in deinem Browser: Melde dich an und erlaube Claude Code dann, dein Konto zu nutzen. Prüfe die Verbindung:

```text
/parallax:connect
```

Claude sagt dir, wie viele Präsentationen es sieht, oder was nicht stimmt und wie du es behebst.

## 2. Vortrag erstellen

Bitte um einen Vortrag und nenne Thema, Länge und Publikum. In Claude Code und Cowork gibt es dafür einen Befehl:

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

In claude.ai fragst du einfach in Worten: „Erstelle eine 15-minütige Einführung in RC-Filter für Studierende im zweiten Jahr.“

Claude arbeitet so, wie es eine sorgfältige Vortragende tun würde:

1. Es fragt nach allem, was es braucht und du nicht gesagt hast, etwa nach dem Publikum oder der Länge.
2. Es schlägt eine Gliederung vor: Folientitel in Abschnitten, jeweils mit Minuten, die zusammen die Länge des Vortrags ergeben. Dann hält es an und wartet auf dich.
3. Wenn du die Gliederung freigibst oder änderst, erstellt es die Präsentation in einem Design, das zum Thema passt, und gibt dir einen Link, um sie im Editor zu öffnen.
4. Es fügt die Folien über ihre Layouts hinzu, mit Gliederungsnotizen, Minuten, Abschnitten und Sprechernotizen, und baut Schaubilder, Graphen und Gleichungen als Parallax-Elemente, nicht als Bilder.
5. Es rendert jede fertige Folie und behebt, was überläuft, sich überlappt oder zu klein zum Lesen ist.

Öffne den Link, um zuzusehen, wie die Folien entstehen. Du kannst weiter bearbeiten, während Claude arbeitet: Ein Textfeld, in dem du tippst, bleibt deins, bis du fertig bist.

## 3. Aus einem Paper einen Vortrag machen

Gib eine arXiv-ID oder einen Link an, oder den Pfad zu einer PDF-Datei oder einem LaTeX-Quellordner, dazu die Länge:

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

In Claude Code und Cowork liest ein `paper-reader`-Agent das Paper eigenständig, damit der lange Text nicht in deiner Unterhaltung landet, und wandelt die Abbildungen, die der Vortrag wahrscheinlich braucht, in PNG-Dateien um. In claude.ai liest Claude es im Chat. Danach zeigt dir Claude die Kernaussage und die wichtigsten Ergebnisse des Papers sowie die vorgeschlagene Gliederung. Sobald du sie freigibst, erstellt Claude den Vortrag mit den eigenen Abbildungen des Papers, auf die Folien hochgeladen und mit Quellenangabe, und mit seinen zentralen Gleichungen. Es prüft die fertige Präsentation, behebt, was behoben werden muss, und sagt dir, welche Abbildungen eventuell zugeschnitten werden müssen und was es weggelassen hat.

::: warning
Abbildungen gehören den Autorinnen und Autoren des Papers. Bevor du einen Vortrag öffentlich teilst, prüfe die Lizenz des Papers: arXiv zeigt sie auf der Abstract-Seite. Claude nennt dir die Lizenz, wenn es sie findet, und welche Abbildungen laut Paper mit Genehmigung eines Verlags abgedruckt wurden.
:::

## 4. Präsentation prüfen

```text
/parallax:review my thesis defense, focus on the figures
```

Claude findet die Präsentation anhand ihres Titels (oder nimmt die, die du zuletzt geändert hast), prüft jede Folie, betrachtet die ganze Präsentation in einem Bild und gibt zurück, was zu beheben ist, sortiert nach Wichtigkeit und mit Foliennummern. Eine Prüfung ändert die Präsentation nie. Bitte Claude, die Korrekturen umzusetzen, denen du zustimmst.

## In eigenen Worten fragen

Die Befehle sind Abkürzungen. Du kannst auch einfach fragen, und Claude nutzt die Skills des Plugins, wenn sie passen:

- „Mach aus meinen Notizen in talk.md einen 12-minütigen Konferenzvortrag.“
- „Füge auf Folie 4 ein Feynman-Diagramm für die Compton-Streuung hinzu.“
- „Annotiere auf Folie 11 die Gleichung, einen Term pro Klick.“
- „Stelle results.csv auf Folie 6 als Graph dar.“
- „Lass meine Vorlesung wie eine Beamer-Präsentation aussehen.“

## Was im Plugin steckt

| Teil | Was er macht |
|------|--------------|
| `/parallax:new-talk` | Ein Briefing, eine Gliederung mit Minuten, dann die Folien, geprüft |
| `/parallax:from-paper` | Ein Vortrag aus einem arXiv-Paper, einer PDF-Datei oder LaTeX-Quelle, mit den eigenen Abbildungen des Papers |
| `/parallax:review` | Prüft eine Präsentation als Ganzes und sortiert, was zu beheben ist |
| `/parallax:theme` | Entwirft ein Design aus einer Beschreibung, einer Marke, einem Bild oder einer Webseite, prüft es auf deinen Folien und speichert es in deiner Designbibliothek |
| `/parallax:new-plugin` | Beginnt ein Community-Plugin, eine neue Art von Folienelement, aus der Vorlage und reicht es zur Prüfung ein, wenn du so weit bist |
| `/parallax:connect` | Prüft die Verbindung und sagt, wie du sie reparierst |
| `building-a-talk` | Der Ablauf: Publikum, Gliederung, Layouts, Sprechernotizen, Prüfungen |
| `paper-to-talk`, `paper-reader` | Liest ein Paper in ein Vortragsbriefing ein und bringt seine Abbildungen mit Quellenangabe auf die Folien |
| `scientific-figures`, `figure-builder` | Macht aus deinen Daten, deinem Plot-Skript oder deiner matplotlib-Abbildung (SVG oder PDF) einen interaktiven Graphen, oder ein Bild, wenn das nicht geht |
| `diagrams` | Wählt das passende eingebaute Element für ein Thema: Graphen, Schaltungen, Feynman, Logik, Kräfte, Venn, Timing, Gantt, Strahlengänge, Notenschrift, Geometrie, TikZ |
| `math-and-notation` | Inline-Mathe, annotierte Gleichungen, Herleitungen und Chemie |
| `deck-themes`, `theme-designer` | Wählt ein Design für Thema und Publikum, passt Farben, Schriften und Stylesheet an, entwirft einen Look nach einer Vorlage mit geprüftem Kontrast und speichert ihn in deiner Designbibliothek |
| `beamer-migration` | Überträgt einen LaTeX-Beamer-Vortrag nach Parallax: importiert ihn, fügt seine Abbildungen ein und behebt, was nicht übernommen wurde |
| `parallax-plugins`, `plugin-developer` | Baut ein Community-Plugin aus der Vorlage, prüft es gegen die Regeln von Parallax und reicht es zur Prüfung ein |
| `review-a-deck`, `deck-reviewer` | Prüft jede Folie, betrachtet die ganze Präsentation, sortiert Korrekturen |

Die Skills funktionieren überall. Die `/parallax:`-Befehle, die Agenten (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) und die Render-Prüfung laufen in Claude Code und Cowork. In claude.ai erledigt Claude die Arbeit der Agenten im Chat.

Das Plugin ist Open Source unter der MIT-Lizenz: [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### Die Render-Prüfung

Wenn Claude einen Durchgang beendet, nachdem es Folien geändert hat, ohne sie sich seitdem anzusehen, schickt das Plugin es einmal zurück, um die geänderten Folien zu rendern. Um das abzuschalten, setze `PARALLAX_RENDER_GATE=off` in der Umgebung, in der Claude Code startet.

## Ohne Plugin: der MCP-Server

Der MCP-Server deines Kontos ist unter `https://parallax-presentations.com/mcp` erreichbar. Eine App, die die Anmeldung bei MCP-Servern unterstützt, braucht nur diese Adresse: Füge sie als Connector hinzu und melde dich bei Parallax an, wenn die App danach fragt. Der Agent bekommt dieselben Werkzeuge wie mit dem Plugin, aber nicht dessen Skills. Sag ihm also genauer, was du willst: zuerst eine Gliederung, eine Aussage pro Folie, ein Rendering jeder Folie, die er ändert.

In ChatGPT sind Connectors, die etwas ändern, Business- und Enterprise-Workspaces vorbehalten und werden von einem Admin hinzugefügt: als eigener MCP-Server mit dieser Adresse und OAuth als Authentifizierung. In claude.ai ist das Plugin der bessere Weg, aber die Adresse allein funktioniert auch als eigener Connector, unter **Customize › Connectors › Add › Add custom connector**.

### Mit einem KI-Zugriffstoken

Für ein Skript oder einen Agenten, der sich nicht anmelden kann, erstellst du ein KI-Zugriffstoken:

1. Klicke in deinem Dashboard oben rechts auf deinen Avatar und wähle **KI-Zugriff**.
2. Gib dem Token einen Namen und wähle, wie lange es gilt: 30 Tage, 90 Tage oder ein Jahr.
3. Lass **Darf Präsentationen erstellen und ändern** eingeschaltet. Ist es aus, kann das Token nur lesen.
4. Klicke auf **Token erstellen** und dann auf **Kopieren**. Das Token wird nur einmal angezeigt.

Sende es im Header `Authorization: Bearer plx_pat_…`. In Claude Code zum Beispiel:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Unter [KI-Zugriff](./ai-access.md) erfährst du mehr über Tokens, etwa worauf sie zugreifen können und wie du eines widerrufst.

Der Server beschreibt dem Agenten seine Werkzeuge. Dazu gehören:

| Werkzeuge | Was sie machen |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Deine Präsentationen finden oder eine aus einer Vorlage oder in einem Design erstellen |
| `get_deck`, `get_slide`, `get_theme` | Die Gliederung, eine Folie vollständig oder das Design lesen |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Folien über ihre Layouts hinzufügen und füllen, Minuten und Abschnitte planen, mehrere Änderungen auf einmal machen |
| `add_element`, `get_element_guide` | Graphen, Gleichungen, Tabellen, Code, TikZ, HTML-Einbettungen und Schaubilder hinzufügen |
| `request_upload`, `add_image`, `add_dataset` | Bilder und Datendateien vom Computer des Agenten senden |
| `import_plot` | Eine aus matplotlib gespeicherte Abbildung (SVG oder PDF) in einen interaktiven Graphen ihrer Daten umwandeln, Ebene für Ebene |
| `check_deck`, `render_slide`, `render_deck` | Probleme auf jeder Folie finden und Folien so sehen, wie sie präsentiert werden |
| `save_theme`, `submit_plugin` | Den Look einer Präsentation in deiner Designbibliothek speichern; ein Community-Plugin zur Prüfung einreichen |

## In Claude oder ChatGPT: eine Präsentation

Um in einer Chat-App an einer einzelnen Präsentation zu arbeiten, öffne sie, klicke auf **Teilen**, wähle **KI-Mitarbeiter-Link…** und füge den Link in der App als Connector hinzu. Unter [KI-Mitarbeiter](./ai-collaborators.md) findest du die Schritte für jede App. Ein Link reicht nur bis zu dieser Präsentation und braucht keine Anmeldung.

## Die Kontrolle behalten

- **Verbundene Apps:** Jede App, über die du dich anmeldest, erscheint unter **KI-Zugriff** bei **Verbundene Apps**, mit dem Zeitpunkt der letzten Nutzung. Eine verbundene App kann Präsentationen erstellen und ändern.
- **Rückgängig:** Vor jeder Sitzung mit Änderungen wird eine Version gespeichert, benannt nach der App oder dem Token, etwa „Vor den Änderungen von Claude“. Stelle sie im **Verlauf** wieder her.
- **Nur lesen:** Ein Token, das ohne **Darf Präsentationen erstellen und ändern** erstellt wurde, kann deine Präsentationen lesen, aber nicht ändern.
- **Tariflimits:** Eine neue Präsentation zählt zu deinem Tarif. Am Limit wird der Agent abgewiesen, statt eine Präsentation zu erstellen, durch die deine älteste nur noch lesbar würde.
- **Abschalten:** Klicke unter **KI-Zugriff** auf das Power-Symbol neben einer verbundenen App oder auf das Papierkorb-Symbol neben einem Token. Der Agent verliert sofort den Zugriff und verschwindet aus den Avataren. Mit **Wieder erlauben** lässt du eine App wieder zu.
- **Was er noch nicht hinzufügen kann:** Videos, Moleküle und Plugins. Der Agent hinterlässt dir eine Notiz auf der Folie, damit du sie im Editor hinzufügst.

## Fehlerbehebung

| Was passiert | Was du tun kannst |
|--------------|------------|
| Die Parallax-Werkzeuge erscheinen nicht in Claude Code, oder `/parallax:connect` sagt, du sollst dich anmelden | Führe `/mcp` aus, wähle `plugin:parallax:parallax` und dann **Authenticate** |
| Claude in claude.ai nutzt Parallax nicht | Öffne den Tab **Connectors** des Plugins und prüfe, ob Parallax verbunden ist |
| Eine App meldet, dass Parallax sie abgeschaltet hat | Du hast sie unter **KI-Zugriff** abgeschaltet. Klicke dort daneben auf **Wieder erlauben** |
| Ein Token funktioniert nicht | Es ist abgelaufen, wurde widerrufen oder falsch eingegeben. Erstelle ein neues |
| Ein Token kann Präsentationen lesen, aber nicht ändern | Es wurde ohne **Darf Präsentationen erstellen und ändern** erstellt. Erstelle ein neues, bei dem es eingeschaltet ist |
| Eine Änderung wird abgewiesen, weil jemand tippt | Jemand bearbeitet gerade dieses Textfeld. Der Agent versucht es später erneut oder arbeitet an einer anderen Folie |
| Eine neue Präsentation wird abgewiesen | Du hast das Limit deines Tarifs erreicht. Lösche eine, die du nicht mehr brauchst, oder lass den Agenten in einer vorhandenen arbeiten |
