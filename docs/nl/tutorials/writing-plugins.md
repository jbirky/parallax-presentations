---
source: 59fa89d5418e
---

# Plug-ins schrijven

Een plug-in is een webpagina die één soort dia-element tekent. Parallax toont de pagina in een afgeschermd frame, geeft de pagina de instellingen van het element en slaat de instellingen op die de pagina wijzigt. Je bewaart de plug-in in een openbare GitHub-repo. Parallax importeert een versie vanaf een tag, en een beheerder beoordeelt die voordat de plug-in in de [galerie](https://parallax-presentations.com/plugins) verschijnt.

Begin met de [plug-insjabloon](https://github.com/jbirky/parallax-plugin-template): kies **Use this template**. Bij de eerste push geeft je nieuwe repo de plug-in zijn eigen naam. De sjabloon bevat een werkend voorbeeld, een build zonder afhankelijkheden, tests en `npm run check`, dat de regels op deze pagina toepast. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) is een grotere plug-in die op dezelfde manier is gemaakt.

## De repo

Bij de tag die je publiceert, bevat de repo:

```
parallax-plugin.json   het manifest
README.md              getoond op de pagina van de plug-in in de galerie
dist/
  sandbox.html         de pagina van het element
  icon.svg             optioneel: een .svg of .png
```

Commit de gebouwde bestanden in `dist/`. Parallax importeert wat er bij de tag in de repo staat, controleert elk bestand tegen de commit en bouwt of draait daar nooit iets. Een versie mag maximaal 40 bestanden in `dist/` hebben, samen maximaal 2 MB en elk maximaal 1 MB, en geen symbolische links.

## Het manifest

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

| Veld | Regel |
| --- | --- |
| `id` | Omgekeerde DNS-notatie in kleine letters, zoals `io.github.you.orbits`. Presentaties vinden een plug-in via zijn id. Zodra je repo een id heeft gebruikt, kan die dus niet meer veranderen en kan geen andere repo hem overnemen. Id's die beginnen met `com.parallax.` zijn gereserveerd voor Parallax. |
| `version` | Semver, gelijk aan de tag: tag `v1.2.0` of `1.2.0` vereist `"version": "1.2.0"` |
| `name`, `description` | Verplicht, maximaal 60 en 300 tekens |
| `license` | Verplicht: een SPDX-id, zoals `MIT` |
| `sandbox` | Verplicht: de pagina, een `.html`-bestand in `dist/` |
| `icon` | Optioneel: een `.svg` of `.png` in `dist/`, getoond in de galerie |
| `homepage`, `author` | Optioneel; links moeten `https` gebruiken |
| `categories` | Optioneel, maximaal 3 van: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Optioneel, maximaal 10, elk maximaal 30 tekens; de zoekfunctie van de galerie gebruikt ze |
| `permissions` | De hosts die de pagina mag bereiken, elk als `network:<host>`, zoals `network:cdn.jsdelivr.net` of `network:*.example.org`. Maximaal 20. |
| `contributes.elementTypes` | 1 tot 10 elementtypen. `type` bestaat uit kleine letters, cijfers en koppeltekens, maximaal 40, en mag niet al door een andere plug-in worden gebruikt. `label` is verplicht, maximaal 60 tekens. `defaultSize` is in beide richtingen 20 tot 4.000 pixels. `defaultData`, maximaal 64 KB, zijn de beginwaarden van de instellingen van een nieuw element. |

Communityplug-ins mogen geen `main` hebben, een script dat in de editor zelf zou draaien, en ook niet de bijdragen die zo'n script nodig hebben (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Een import die ze bevat, wordt geweigerd, met vermelding van de regel die wordt overtreden.

## De pagina

`sandbox.html` is één zelfstandige pagina. Parallax schrijft de pagina rechtstreeks in het frame, dus links naar andere bestanden in `dist/` leiden nergens heen. Zet scripts, stijlen en gegevens in de pagina zelf, of laad bibliotheken van een host die in je `permissions` staat.

Het frame heeft de grootte van het element. Stem de pagina dus af op `window.innerWidth` en `window.innerHeight` en teken opnieuw bij `resize`. Laat de achtergrond van de pagina transparant zodat de dia erdoorheen zichtbaar is, of bied er een instelling voor aan.

In de editor reageert het element alleen op klikken en aanwijzen zolang het geselecteerd is. Tijdens het presenteren doet het dat altijd.

## Communiceren met Parallax

Parallax zet `window.parallax` in de pagina voordat de eigen scripts van de pagina draaien.

| Aanroep | Wat het doet |
| --- | --- |
| `parallax.data` | De instellingen van het element: een kopie, beginnend bij `defaultData` |
| `parallax.onDataChanged(fn)` | Roept `fn` aan met de instellingen wanneer die veranderen: wanneer de editor ze voor het eerst stuurt, na **Ongedaan maken** of wanneer iemand die met je meebewerkt ze wijzigt |
| `parallax.updateData(patch)` | Voegt `patch` samen met de instellingen. In de editor wordt de wijziging opgeslagen en kan ze ongedaan worden gemaakt. In een gepresenteerde presentatie blijft ze gelden tot het einde van de presentatie. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | De grootte van het element |
| `parallax.datasets` | De datasets van de presentatie: `list()`, `schema(name)`, `query(name, { columns, limit, offset })` en `load(name)`, zoals beschreven in [Live datasets](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | `fetch`, voor de hosts in je `permissions` |
| `parallax.reportError(message)` | Schrijft het bericht naar de console van de editor |

In de editor is `parallax.data` leeg totdat de editor de instellingen stuurt, een moment nadat de pagina is geladen. Teken op basis daarvan, en opnieuw telkens wanneer ze veranderen:

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Een gepresenteerde presentatie bevat alleen de datasets die de elementen noemen. De naam van een dataset in de instellingen van een element telt mee, dus bewaar de naam die de gebruiker heeft gekozen in de gegevens van het element, want `parallax.datasets.query` heeft die nodig.

## Wat de pagina kan bereiken

De pagina draait in een sandbox met een eigen origin. Ze kan geen cookies of de rest van Parallax lezen, en `localStorage` geeft een fout. Bewaar alles wat moet blijven dus in de instellingen van het element.

De pagina kan alleen laden en ophalen van de hosts in haar `permissions`, via `https`. Inline scripts en stijlen, `data:`- en `blob:`-adressen werken; al het andere wordt geblokkeerd, ook afbeeldingen en lettertypen van andere sites. Een plug-in die geen hosts noemt, werkt offline en in geëxporteerde presentaties.

## Uitproberen

Open `dist/sandbox.html` los in een browser. `window.parallax` is dan niet aanwezig, dus begin met je standaardwaarden als het ontbreekt, zoals Exoplanet plot doet. Test wat je kunt als gewone functies. De tests van Exoplanet plot controleren ook `dist/` tegen de broncode en het manifest tegen deze regels.

## Publiceren

1. Tag de commit met de versie, zoals `v1.0.0`, en push de tag.
2. Open in de editor **Plug-ins › Plug-ins bekijken… › Publiceren**. Plak het adres van de repo, kies **Opzoeken**, selecteer de tag en kies **Importeren**. Als de plug-in een regel overtreedt, wordt de import geweigerd en wordt elke overtreden regel vermeld.
3. Een beheerder beoordeelt de versie. De beheerder ziet de commit, de hosts die de plug-in mag bereiken, de bestanden, de wijzigingen sinds de laatst goedgekeurde versie en de plug-in zelf met de standaardinstellingen. **Jouw imports**, onder **Publiceren**, toont de status en eventuele opmerkingen van de beheerder.

Zodra een versie is goedgekeurd, verschijnt de plug-in in de galerie en onder **Bladeren**.

## Nieuwe versies

Wijzig de versie in `parallax-plugin.json`, bouw, commit, tag en push de tag. Elke nacht zoekt Parallax naar nieuwe versietags in de repo's van vermelde plug-ins en importeert die ter beoordeling. Wil je dat een versie sneller wordt beoordeeld, importeer die dan zelf onder **Publiceren**.

Presentaties houden de versie waarmee hun elementen zijn ingevoegd. Wanneer een nieuwere versie is goedgekeurd, biedt de editor die aan iedereen die een presentatie opent waarin de plug-in wordt gebruikt. Zorg er dus voor dat de volgende versie de instellingen van een versie kan lezen: voeg nieuwe instellingen met standaardwaarden toe in plaats van oude te hernoemen.
