---
source: 16e0c5ce3a48
---

# Exportieren und teilen

Parallax unterstützt mehrere Exportformate, damit du deine Präsentation in jeder Situation teilen kannst: live im Web, offline auf einer Konferenz oder eingebettet in ein Dokument.

## HTML-Export (eigenständig)

Der Standard-HTML-Export erzeugt eine **eigenständige `.html`-Datei**, die reveal.js und weitere Ressourcen von einem CDN lädt.

- Öffne deine Präsentation im Editor.
- Wähle **Datei › Exportieren › HTML**.
- Speichere die `.html`-Datei auf deinem Computer.
- Öffne die Datei in einem beliebigen Browser, um zu präsentieren.

::: tip
Eigenständiges HTML ist das kleinste Dateiformat, weil die Ressourcen erst beim Öffnen von einem CDN geladen werden. Nutze es, wenn du mit einer Internetverbindung rechnest.
:::

## Offline-HTML

Offline-HTML bettet alle externen CSS-, JavaScript- und Schriftdateien direkt ein, sodass die Datei **ganz ohne Internetverbindung** funktioniert.

- Wähle **Datei › Exportieren › Offline-HTML**.
- Beim Export werden alle CDN-Ressourcen heruntergeladen und eingebettet. Das kann ein paar Sekunden dauern.
- Die fertige Datei ist eigenständig und lässt sich auf einen USB-Stick kopieren oder per E-Mail verschicken.

::: tip
Nutze Offline-HTML, wenn du an einem Konferenzort präsentierst, an dem das WLAN unzuverlässig sein könnte, oder wenn du Folien an Studierende verteilst.
:::

## Eine Folie als HTML

Wähle **Datei › Exportieren › Diese Folie als HTML**, um nur die aktuelle Folie als eigene Seite herunterzuladen.

## Mit Anmerkungen

Wenn du beim Präsentieren auf die Folien gezeichnet hast, exportiert **Datei › Exportieren › Mit Anmerkungen…** die Präsentation mit den Zeichnungen einer Sitzung (siehe [Auf Folien zeichnen](./drawing-on-slides.md)).

## PDF

Exportiere ein **druckfertiges PDF** über den Druckdialog des Browsers, mit den Druckstilen von reveal.js.

- Wähle **Datei › Exportieren › PDF**.
- Der Editor öffnet in einem neuen Tab eine für den Druck optimierte Ansicht, in der alle Fragmente aufgeklappt sind.
- Drücke **Ctrl+P** (oder Cmd+P) und wähle im Druckdialog „Als PDF speichern“.
- Stelle die Ränder auf „Keine“, um das beste Ergebnis zu erhalten.

::: warning
Der PDF-Export nutzt die Druckfunktion des Browsers. Komplexe Layouts, eigene Schriften oder TikZ-Diagramme können etwas anders aussehen als auf dem Bildschirm. Prüfe die Druckvorschau, bevor du das PDF fertigstellst.
:::

## PPTX (PowerPoint)

Exportiere eine **PowerPoint-kompatible `.pptx`-Datei**, um sie in Microsoft Office, Google Slides oder LibreOffice Impress zu bearbeiten.

- Wähle **Datei › Exportieren › PowerPoint (.pptx)**.
- Text, Bilder und einfache Formen werden als bearbeitbare PowerPoint-Elemente exportiert.
- Bilder behalten ihren Zuschnitt und ihre Einpassung. Ein Bild, das von einer anderen Website verlinkt ist, lässt sich unter Umständen nicht kopieren; der Editor listet alle ausgelassenen Bilder auf. Lade diese stattdessen in die Präsentation hoch.
- Komplexe Elemente wie LaTeX-Blöcke werden in der PPTX-Datei als Bilder eingefügt.

## Links zum Teilen

Erstelle eine **URL zum Teilen**, mit der andere deine Präsentation direkt im Browser ansehen können, ganz ohne Installation.

- Klicke auf **Teilen** (neben **Präsentieren**) → **Link teilen…**.
- Klicke auf **Teilen aktivieren** und dann auf den Link, um ihn zu kopieren. Alle, die den Link haben, können die Präsentation im Präsentationsmodus ansehen, aber nicht bearbeiten.
- **Teilen deaktivieren** macht den Link ungültig. Wenn du erneut teilst, entsteht ein neuer Link.
- Wenn jemand stattdessen mitbearbeiten soll, wähle **Teilen** → **Bearbeiter…** und schick der Person einen Einladungslink (siehe [Gemeinsam bearbeiten](./editing-with-others.md)).

::: tip
Teilen gibt es nur in der Cloud-Version auf parallax-presentations.com. Die selbst gehostete Version und die Desktop-App speichern alles auf deinem Computer. Teile dort stattdessen eine exportierte HTML-Datei.
:::

## GitHub-Synchronisierung und Hosting

Lade deine Präsentationen in ein **GitHub-Repository** hoch und hoste sie kostenlos mit **GitHub Pages**, ohne eigenes Hosting einrichten zu müssen.

### GitHub einrichten

1. Öffne eine beliebige Präsentation, klicke oben rechts auf **Synchronisieren** (neben **Teilen**) und wähle **GitHub…**.
2. Gib den **Repository-Besitzer** (deinen Benutzernamen oder deine Organisation) und den **Repository-Namen** ein.
3. Erstelle ein [Personal Access Token](https://github.com/settings/tokens) mit dem Scope `repo` und füge es in das Token-Feld ein.
4. Lege optional eine **Pages-URL** fest, wenn du eine eigene Domain nutzt (z. B. `https://yoursite.com/presentations`). Bleibt das Feld leer, wird `https://<owner>.github.io/<repo>` verwendet.
5. Klicke auf **Einstellungen speichern**.

Diese Einstellungen werden einmal gespeichert und für alle deine Präsentationen verwendet.

### Eine Präsentation pushen

1. Wähle **Synchronisieren › GitHub…**, gib optional eine Commit-Nachricht ein und klicke auf **Zu GitHub pushen**.
2. Parallax exportiert eine eigenständige `presentation.html` und die Rohdaten `presentation.json` in einen Ordner, der nach dem Titel deiner Präsentation benannt ist. Was du beim Präsentieren gezeichnet hast, ist nicht enthalten.
3. Alle Bilder und Ressourcen, die in der Präsentation verwendet werden, werden zusammen mit dem HTML in einen Unterordner `assets/` hochgeladen.
4. Im Stammverzeichnis des Repositorys wird automatisch eine `README.md` mit Links zu allen hochgeladenen Präsentationen erstellt.

Jeder Push erzeugt einen neuen Commit. So hast du für jede Präsentation im Repository den vollständigen Versionsverlauf.

### Auf GitHub Pages hosten

Nach dem Push kannst du deine Präsentationen mit GitHub Pages als Website veröffentlichen:

1. Öffne dein Repository auf GitHub → **Settings → Pages**.
2. Wähle unter **Source** den Branch (meist `main`) und den Ordner (`/ (root)`).
3. Klicke auf **Save**. GitHub veröffentlicht deine Seite innerhalb von ein, zwei Minuten.
4. Deine Präsentationen sind jetzt unter `https://<owner>.github.io/<repo>/<folder>/presentation.html` erreichbar.

Die automatisch erstellte `README.md` enthält direkte Links zu allen Präsentationen. Du kannst diese Links mit allen teilen: Sie laden sofort in jedem Browser, ohne Anmeldung oder zusätzliche Software.

::: tip
Wenn du mehrere Präsentationen in einem Repository hast, bekommt jede ihren eigenen Ordner. Pushe so viele, wie du möchtest: Die Übersicht in der README wird bei jedem Push automatisch aktualisiert.
:::

### Versionsverlauf aus GitHub

Parallax kann auch den Commit-Verlauf von GitHub abrufen, damit du frühere Versionen einer Präsentation durchsuchen und wiederherstellen kannst:

- Wähle im Editor **Datei › Versionsverlauf…**.
- Sieh dir frühere Commits mit Zeitstempeln und Nachrichten an.
- Klicke auf eine Version, um eine Vorschau zu sehen, und stelle sie bei Bedarf wieder her.

So hast du zusätzlich zu den integrierten Snapshots eine Versionskontrolle über Git.
