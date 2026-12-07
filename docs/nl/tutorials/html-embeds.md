---
source: 3eb440adbca5
---

# HTML-embeds en p5.js

Plaats eigen interactieve inhoud direct op je dia's: D3-visualisaties, canvasanimaties, willekeurige HTML of p5.js-sketches.

## HTML-/D3-embed

1. Open **Invoegen** in de werkbalk en klik onder **Insluiten** op **D3** (of op **HTML** voor een lege pagina).
2. Er opent een code-editor met een D3-spreidingsdiagram als startpunt.
3. Schrijf willekeurige geldige HTML. De inhoud wordt weergegeven in een afgeschermd iframe.
4. Klik op **Toepassen** om het in te voegen. Het element is direct op de dia te zien.

De ingesloten HTML staat volledig op zichzelf. Het werkt in de presentatiemodus, in geëxporteerde bestanden en via gedeelde links. Externe scripts (D3, Three.js enz.) kun je via een CDN laden.

### Voorbeeldresultaat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Bewerkbare inhoud

Een embed kan zijn woorden en getallen in een JSON-blok bewaren in plaats van in het script. Parallax toont dat blok dan als formulier, zodat iedereen de tekst kan wijzigen zonder de code te lezen. De embeds van het sjabloon Design review werken zo.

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

Dubbelklik op een embed met een inhoudsblok, of klik op **Inhoud bewerken…** in het rechterpaneel, om het formulier naast een voorbeeld van de embed te openen. Het tabblad **Code** bevat nog steeds de hele pagina. Het formulier toont:

- elk woord of elke zin als tekstvak, elk getal als getalvak en elke waar of onwaar als selectievakje;
- een lijst met woorden of getallen als één item per regel;
- een lijst met records, zoals `parts` hierboven, als tabel: één kolom per veld, met knoppen om rijen toe te voegen, te verplaatsen en te verwijderen;
- een groep velden, `{ … }`, als de afzonderlijke velden, ingesprongen.

Met twee optionele sleutels stem je het formulier af. Sleutels die met `$` beginnen, worden niet als veld getoond:

- `"$labels": { "dv": "Δv (km/s)" }` geeft een veld een naam. Zonder label wordt `altitudeKm` getoond als "Altitude km".
- `"$choices": { "status": ["Open", "In work", "Closed"] }` maakt van een veld een menu, overal waar het voorkomt.

Stel tekst in met `textContent`, niet met `innerHTML`, zodat een `<` die in het formulier wordt getypt ook als `<` verschijnt.

### Klik voor klik opbouwen

Een embed kan zich opbouwen terwijl je door de dia klikt, zoals de diagrammen van Parallax zelf. Stel in het rechterpaneel **Stappen** in op het aantal klikken dat nodig is, en **Eerste stap bij diastap** als andere onderdelen van de dia eerst verschijnen. Het script ontvangt de klikken via `parallax`:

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

- Teken hoe elke stap eruitziet, ongeacht de vorige stap: wie terugbladert naar een dia, springt direct naar de laatste stap.
- Een presentatie laadt bij het openen de embeds van alle dia's. Start een animatie dus in `onShow`, niet bij het laden van de pagina.
- In de editor wordt de embed getoond bij de laatste stap.
- `parallax.step`, `parallax.steps` en `parallax.shown` geven aan waar de embed zich nu bevindt.

## p5.js-sketches

1. Open **Invoegen** in de werkbalk en klik onder **Insluiten** op **p5.js**.
2. Er opent een code-editor waarin de p5.js-bibliotheek al is geladen.
3. Schrijf je p5.js-sketch met `setup()` en `draw()`.
4. Klik op **Toepassen**. De sketch wordt direct op de dia weergegeven.

### Voorbeeldresultaat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Tips

- HTML-embeds krijgen `EMBED_WIDTH` en `EMBED_HEIGHT` als globale JavaScript-variabelen. Gebruik ze om je canvas responsief te schalen.
- Klik op de knop **Diavoorbeeld** in het rechterpaneel om je embed in de presentatiemodus te testen zonder door de hele presentatie te bladeren.
- Embeds ondersteunen muisinteractie in de presentatiemodus: hovereffecten, klikhandlers en scrollen werken allemaal binnen het iframe.
- Een lege embed betekent meestal dat het script is mislukt. De console van je browser laat zien waarom, en `render_slide` van een AI-agent toont de fouten met hun regelnummers en elke bibliotheek die niet is geladen.
- HTML-embeds en p5-sketches kunnen de datasets van de presentatie lezen met `parallax.datasets.query("name")`, in de editor en tijdens het presenteren. Zie [Live datasets](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
