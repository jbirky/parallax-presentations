---
source: 59fa89d5418e
---

# Plugins schreiben

Ein Plugin ist eine Webseite, die eine Art von Folienelement zeichnet. Parallax zeigt die Seite in einem abgeschotteten Frame (Sandbox) an, übergibt ihr die Einstellungen des Elements und speichert die Einstellungen, die sie ändert. Du verwaltest das Plugin in einem öffentlichen GitHub-Repo. Parallax importiert eine Version anhand eines Tags, und ein Admin prüft sie, bevor sie in der [Galerie](https://parallax-presentations.com/plugins) erscheint.

Beginne mit der [Plugin-Vorlage](https://github.com/jbirky/parallax-plugin-template): Wähle **Use this template**. Beim ersten Push benennt dein neues Repo das Plugin nach sich selbst. Die Vorlage enthält ein funktionierendes Beispiel, einen Build ohne Abhängigkeiten, Tests und `npm run check`, das die Regeln auf dieser Seite prüft. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) ist ein größeres Plugin, das auf die gleiche Weise entstanden ist.

## Das Repo

Beim Tag, den du veröffentlichst, enthält das Repo:

```
parallax-plugin.json   das Manifest
README.md              wird auf der Seite des Plugins in der Galerie angezeigt
dist/
  sandbox.html         die Seite des Elements
  icon.svg             optional: eine .svg- oder .png-Datei
```

Committe die gebauten Dateien in `dist/`. Parallax importiert, was beim Tag im Repo liegt, prüft jede Datei gegen den Commit und baut oder führt dort nie etwas aus. Eine Version darf höchstens 40 Dateien in `dist/` haben, insgesamt 2 MB und je Datei 1 MB, und keine symbolischen Links.

## Das Manifest

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| Feld | Regel |
| --- | --- |
| `id` | Reverse-DNS in Kleinbuchstaben, z. B. `io.github.you.orbits`. Präsentationen finden ein Plugin über seine ID. Deshalb lässt sie sich nicht mehr ändern, sobald dein Repo sie verwendet hat, und kein anderes Repo kann sie übernehmen. IDs, die mit `com.parallax.` beginnen, sind für Parallax reserviert. |
| `version` | Semver, identisch mit dem Tag: Tag `v1.2.0` oder `1.2.0` erfordert `"version": "1.2.0"` |
| `name`, `description` | Pflicht, höchstens 60 bzw. 300 Zeichen |
| `license` | Pflicht: eine SPDX-ID, z. B. `MIT` |
| `sandbox` | Pflicht: die Seite, eine `.html`-Datei in `dist/` |
| `icon` | Optional: eine `.svg`- oder `.png`-Datei in `dist/`, wird in der Galerie angezeigt |
| `homepage`, `author` | Optional; Links müssen `https` verwenden |
| `categories` | Optional, höchstens 3 aus: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Optional, höchstens 10, je höchstens 30 Zeichen; die Suche der Galerie berücksichtigt sie |
| `permissions` | Die Hosts, die die Seite erreichen darf, jeweils als `network:<host>`, z. B. `network:cdn.jsdelivr.net` oder `network:*.example.org`. Höchstens 20. |
| `contributes.elementTypes` | 1 bis 10 Elementtypen. `type` besteht aus Kleinbuchstaben, Ziffern und Bindestrichen, höchstens 40 Zeichen, und darf nicht schon von einem anderen Plugin verwendet werden. `label` ist Pflicht, höchstens 60 Zeichen. `defaultSize` liegt in jeder Richtung zwischen 20 und 4.000 Pixeln. `defaultData`, höchstens 64 KB, sind die Anfangseinstellungen eines neuen Elements. |

Community-Plugins dürfen kein `main` haben, also kein Skript, das im Editor selbst laufen würde, und auch nicht die Erweiterungen, die eines benötigen (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Ein Import, der sie enthält, wird abgelehnt, mit Angabe der verletzten Regel.

## Die Seite

`sandbox.html` ist eine einzelne, in sich geschlossene Seite. Parallax schreibt sie direkt in den Frame, daher führen Links zu anderen Dateien in `dist/` ins Leere. Bette Skripte, Styles und Daten in die Seite ein oder lade Bibliotheken von einem Host, der in deinen `permissions` steht.

Der Frame hat die Größe des Elements. Richte die Seite also nach `window.innerWidth` und `window.innerHeight` aus und zeichne bei `resize` neu. Lass den Hintergrund der Seite transparent, damit die Folie durchscheint, oder biete dafür eine Einstellung an.

Im Editor reagiert das Element nur auf Klicks und Hover, solange es ausgewählt ist. Wird die Präsentation vorgeführt, reagiert es immer.

## Mit Parallax kommunizieren

Parallax stellt `window.parallax` in der Seite bereit, bevor deren eigene Skripte laufen.

| Aufruf | Funktion |
| --- | --- |
| `parallax.data` | Die Einstellungen des Elements: eine Kopie, ausgehend von `defaultData` |
| `parallax.onDataChanged(fn)` | Ruft `fn` mit den Einstellungen auf, wenn sie sich ändern: wenn der Editor sie zum ersten Mal sendet, nach **Rückgängig** oder wenn jemand, der mit dir bearbeitet, sie ändert |
| `parallax.updateData(patch)` | Führt `patch` mit den Einstellungen zusammen. Im Editor wird die Änderung gespeichert und lässt sich rückgängig machen. In einer vorgeführten Präsentation gilt sie für die Dauer des Vortrags. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | Die Größe des Elements |
| `parallax.datasets` | Die Datensätze der Präsentation: `list()`, `schema(name)`, `query(name, { columns, limit, offset })` und `load(name)`, wie unter [Live-Datensätze](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) beschrieben |
| `parallax.fetch(url, options)` | `fetch` für die Hosts in deinen `permissions` |
| `parallax.reportError(message)` | Schreibt die Meldung in die Konsole des Editors |

Im Editor ist `parallax.data` leer, bis der Editor die Einstellungen sendet, einen Moment nachdem die Seite geladen ist. Zeichne damit, und erneut bei jeder Änderung:

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Eine vorgeführte Präsentation enthält nur die Datensätze, die ihre Elemente nennen. Der Name eines Datensatzes in den Einstellungen eines Elements zählt dazu. Speichere also den Namen, den die Person gewählt hat, in den Daten des Elements, da `parallax.datasets.query` ihn benötigt.

## Was die Seite erreichen kann

Die Seite läuft in einer Sandbox mit eigenem Origin. Sie kann weder Cookies noch den Rest von Parallax lesen, und `localStorage` wirft einen Fehler. Speichere alles, was erhalten bleiben soll, daher in den Einstellungen des Elements.

Sie kann nur von den Hosts in ihren `permissions` laden und abrufen, und zwar über `https`. Inline-Skripte und -Styles sowie `data:`- und `blob:`-Adressen funktionieren; alles andere wird blockiert, auch Bilder und Schriften von anderen Websites. Ein Plugin, das keine Hosts angibt, funktioniert offline und in exportierten Präsentationen.

## Ausprobieren

Öffne `dist/sandbox.html` einzeln im Browser. `window.parallax` ist dort nicht vorhanden. Starte also mit deinen Standardwerten, wenn es fehlt, so wie Exoplanet plot es tut. Teste, was möglich ist, als einfache Funktionen; die Tests von Exoplanet plot prüfen außerdem `dist/` gegen die Quellen und das Manifest gegen diese Regeln.

## Veröffentlichen

1. Versieh den Commit mit der Version als Tag, z. B. `v1.0.0`, und pushe den Tag.
2. Öffne im Editor **Plugins › Plugins durchsuchen… › Veröffentlichen**. Füge die Adresse des Repos ein, wähle **Abrufen**, wähle den Tag und dann **Importieren**. Verletzt das Plugin eine Regel, wird der Import abgelehnt und jede verletzte Regel aufgeführt.
3. Ein Admin prüft die Version. Er sieht den Commit, die Hosts, die das Plugin erreichen darf, die Dateien, die Änderungen seit der letzten freigegebenen Version und das Plugin in Aktion mit seinen Standardeinstellungen. **Deine Importe** unter **Veröffentlichen** zeigt den Status und eventuelle Anmerkungen des Admins.

Sobald eine Version freigegeben ist, erscheint das Plugin in der Galerie und unter **Durchsuchen**.

## Neue Versionen

Ändere die Version in `parallax-plugin.json`, baue, committe, tagge und pushe den Tag. Jede Nacht sucht Parallax in den Repos gelisteter Plugins nach neuen Versions-Tags und importiert sie zur Prüfung. Soll eine Version schneller geprüft werden, importiere sie selbst unter **Veröffentlichen**.

Präsentationen behalten die Version, mit der ihre Elemente eingefügt wurden. Wird eine neuere freigegeben, bietet der Editor sie allen an, die eine Präsentation mit dem Plugin öffnen. Achte also darauf, dass die nächste Version die Einstellungen einer Version lesen kann: Füge neue Einstellungen mit Standardwerten hinzu, statt alte umzubenennen.
