---
source: 3eb440adbca5
---

# HTML-Einbettungen und p5.js

Bette eigene interaktive Inhalte direkt in deine Folien ein: D3-Visualisierungen, Canvas-Animationen, beliebiges HTML oder p5.js-Sketches.

## HTML-/D3-Einbettung

1. Öffne **Einfügen** in der Symbolleiste und klicke unter **Einbetten** auf **D3** (oder auf **HTML** für eine leere Seite).
2. Ein Code-Editor öffnet sich mit einem D3-Streudiagramm als Vorlage.
3. Schreib beliebiges gültiges HTML. Der Inhalt wird in einem abgeschotteten iframe dargestellt.
4. Klicke auf **Anwenden**, um ihn einzufügen. Das Element erscheint sofort als Vorschau auf der Folie.

Das eingebettete HTML ist vollständig eigenständig. Es funktioniert im Präsentationsmodus, in exportierten Dateien und in geteilten Links. Externe Skripte (D3, Three.js usw.) lassen sich über ein CDN laden.

### Beispielausgabe

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Bearbeitbare Inhalte

Eine Einbettung kann ihre Texte und Zahlen in einem JSON-Block statt im Skript ablegen. Parallax zeigt diesen Block dann als Formular, sodass jeder den Text ändern kann, ohne den Code zu lesen. Die Einbettungen der Vorlage „Design-Review“ funktionieren so.

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

Doppelklicke auf eine Einbettung mit Inhaltsblock oder klicke im rechten Bereich auf **Inhalt bearbeiten…**, um das Formular neben einer Vorschau der Einbettung zu öffnen. Im Tab **Code** steht weiterhin die ganze Seite. Das Formular zeigt:

- jedes Wort und jeden Satz als Textfeld, jede Zahl als Zahlenfeld und jeden Wahr-/Falsch-Wert als Kontrollkästchen;
- eine Liste von Wörtern oder Zahlen mit einem Eintrag pro Zeile;
- eine Liste von Datensätzen wie `parts` oben als Tabelle: eine Spalte pro Feld, mit Schaltflächen zum Hinzufügen, Verschieben und Entfernen von Zeilen;
- eine Gruppe von Feldern, `{ … }`, als ihre Felder, eingerückt.

Zwei optionale Schlüssel passen das Formular an. Schlüssel, die mit `$` beginnen, werden nicht als Felder angezeigt:

- `"$labels": { "dv": "Δv (km/s)" }` benennt ein Feld. Ohne Beschriftung erscheint `altitudeKm` als „Altitude km“.
- `"$choices": { "status": ["Open", "In work", "Closed"] }` macht aus einem Feld überall, wo es vorkommt, ein Menü.

Setze Text mit `textContent`, nicht mit `innerHTML`, damit ein im Formular getipptes `<` auch als `<` erscheint.

### Schritt für Schritt aufbauen

Eine Einbettung kann sich beim Durchklicken ihrer Folie aufbauen, so wie die Schaubilder von Parallax. Stell im rechten Bereich unter **Schritte** ein, wie viele Klicks sie braucht, und unter **Erster Schritt bei Folienschritt**, falls andere Dinge auf der Folie zuerst erscheinen. Ihr Skript erfährt von den Klicks über `parallax`:

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- Zeichne jeden Schritt so, wie er aussehen soll, egal welcher Schritt davor kam: Wer zu einer Folie zurückgeht, landet direkt bei ihrem letzten Schritt.
- Eine Präsentation lädt beim Öffnen die Einbettungen aller Folien. Starte eine Animation deshalb in `onShow` und nicht beim Laden der Seite.
- Im Editor wird die Einbettung in ihrem letzten Schritt angezeigt.
- `parallax.step`, `parallax.steps` und `parallax.shown` geben an, wo sie gerade steht.

## p5.js-Sketches

1. Öffne **Einfügen** in der Symbolleiste und klicke unter **Einbetten** auf **p5.js**.
2. Ein Code-Editor öffnet sich, in dem die p5.js-Bibliothek bereits geladen ist.
3. Schreib deinen p5.js-Sketch mit `setup()` und `draw()`.
4. Klicke auf **Anwenden**. Der Sketch läuft direkt auf der Folie.

### Beispielausgabe

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Tipps

- HTML-Einbettungen erhalten `EMBED_WIDTH` und `EMBED_HEIGHT` als globale JavaScript-Variablen. Nutze sie, um die Größe deines Canvas anzupassen.
- Klicke im rechten Bereich auf **Folienvorschau**, um deine Einbettung im Präsentationsmodus zu testen, ohne durch die ganze Präsentation zu blättern.
- Einbettungen reagieren im Präsentationsmodus auf die Maus: Hover-Effekte, Klick-Handler und Scrollen funktionieren alle im iframe.
- Eine leere Einbettung bedeutet meist, dass ihr Skript fehlgeschlagen ist. Die Konsole deines Browsers zeigt den Grund, und `render_slide` eines KI-Agenten listet die Fehler mit ihren Zeilen sowie jede Bibliothek auf, die nicht geladen wurde.
- HTML-Einbettungen und p5-Sketches können die Datensätze der Präsentation mit `parallax.datasets.query("name")` lesen, im Editor und beim Präsentieren. Siehe [Live-Datensätze](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
