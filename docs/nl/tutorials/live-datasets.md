---
source: 379ea84bf506
---

# Live datasets

Een live dataset komt van een webadres of een TAP-query in plaats van uit een bestand dat je uploadt. Parallax haalt de data op wanneer je de dataset maakt en daarna volgens het schema dat je kiest, zodat een presentatie die de dataset gebruikt actueel blijft. Elke keer dat de data verandert, bewaart Parallax de nieuwe versie. De laatste vijf versies blijven bewaard, plus elke versie die een presentatie vasthoudt.

Datasets komen op dia's terecht via de datalijnen van een grafiek (zie [Grafieken](./graphs.md#plotting-data)), via HTML-, p5- en plug-inelementen met `parallax.datasets` (zie [hieronder](#datasets-in-html-p5-and-plugin-elements)) en via de eigen code van plug-ins met `ctx.datasets.query("name")`. Je opent ze met de knop **Data** boven in de editor.

## Een dataset maken

Kies in het venster Datasets **Toevoegen** en daarna **Via een URL** of **Via een TAP-query**.

| Bron | Wat je opgeeft |
| --- | --- |
| **URL** | Het adres van een CSV-, TSV- of JSON-bestand. Een Google Sheet werkt via de gepubliceerde CSV-link. Staan de rijen ergens binnen de JSON, geef dan aan waar: `data.items`. |
| **TAP-query** | Een TAP-service en een ADQL-query. Het NASA Exoplanet Archive, Gaia, IRSA, SIMBAD en VizieR staan al voor je klaar. Elke andere TAP-service werkt ook. |

Kies **Testen** om de data één keer op te halen en de kolommen en eerste rijen te zien. Weigert de bron, dan zie je waarom, in de woorden van de bron zelf, bijvoorbeeld `ORA-00904: 'NOSUCHCOL': invalid identifier` van een TAP-service.

Geef de dataset daarna een naam en kies hoe vaak hij wordt vernieuwd: elk uur, dagelijks, wekelijks of alleen als je op **Vernieuwen** drukt. Een **sleutelkolom**, zoals de naam van een planeet, is optioneel. Met een sleutelkolom telt data die in een andere volgorde terugkomt niet als wijziging.

Een bron die een sleutel nodig heeft, krijgt één header, geschreven als `Name: value` (bijvoorbeeld `X-API-Key: abc123`). De header wordt versleuteld opgeslagen en nooit meer getoond.

### Een voorbeeld: alle exoplaneten met een massa

Via een TAP-query, met het NASA Exoplanet Archive:

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Gebruik `pscomppars`, met één rij per planeet. `ps` heeft één rij per planeet per artikel. Maak `pl_name` de sleutelkolom.

### Nog een: de sterren binnen 50 parsec

Via een TAP-query, met Gaia:

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Een parallax van meer dan 20 milliboogseconden betekent een afstand van minder dan 50 parsec. De andere voorwaarden houden de sterren over waarvan je de parallax en de kleur kunt vertrouwen. Binnen enkele seconden komen er zo'n 28.000 terug. Zonder sleutelkolom zorgt `order by source_id` ervoor dat een ongewijzigd antwoord in dezelfde volgorde blijft, zodat een vernieuwing die niets nieuws vindt niet als wijziging telt.

Voeg voor een HR-diagram twee kolommen toe (zie [Stappen](#steps-shaping-the-data)): `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, de absolute magnitude, en daarna `luminosity = 10^(0.4 * (4.67 - M_G))`, de helderheid van de ster in Gaia's G-band ten opzichte van die van de zon. Zet `bp_rp` op de horizontale as en `luminosity` op de verticale as met een logaritmische schaal, zodat helderdere sterren hoger staan.

## Vernieuwen

Een live dataset wordt volgens zijn schema vernieuwd zolang een presentatie hem gebruikt (hij is dan aan de presentatie gekoppeld). Andere datasets wachten tot je op **Vernieuwen** drukt. Dat kan één keer per minuut.

Mislukt het ophalen, dan houdt de dataset de versie die hij had, toont hij de fout en probeert hij het na 15 minuten opnieuw, daarna na 30 enzovoort, maar nooit later dan zijn schema. Na 10 mislukte pogingen op rij stopt hij tot je op **Vernieuwen** drukt.

## Versies en vastzetten

Het tabblad **Versies** toont de bewaarde versies en de recente ophaalpogingen. **Vastzetten voor deze presentatie** houdt de presentatie bij één versie, wat latere ophaalacties ook opleveren. Dat is handig voor een praatje dat je hebt ingestudeerd. **Losmaken** volgt weer de nieuwste versie. Vastzetten geldt per presentatie: andere presentaties houden hun eigen instelling.

## Stappen: de data vormgeven

Met het tabblad **Stappen** geef je elke dataset vorm, live of geüpload, voordat dia's hem krijgen. De stappen worden bij elke keer lezen op volgorde uitgevoerd. Ze volgen dus elke vernieuwing, en ook een vastgezette versie krijgt ze. De tabel eronder laat tijdens het bewerken zien wat de dia's krijgen.

| Stap | Wat hij doet |
| --- | --- |
| **Rijen behouden** | Behoudt de rijen waarvoor een expressie waar is: `pl_bmasse > 10 and disc_year >= 2000` |
| **Kolom toevoegen** | Een nieuwe kolom op basis van een expressie: `mass_mj = pl_bmasse / 317.83` |
| **Kolommen behouden** | Alleen de kolommen die je opgeeft, in die volgorde |
| **Kolom hernoemen** | Geeft een kolom een nieuwe naam |
| **Sorteren** | Sorteert de rijen op een kolom. Ontbrekende waarden komen achteraan |
| **Groeperen en tellen** | Eén rij per groep, met `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` of `median(…)`. Voeg `as name` toe om het resultaat een naam te geven |
| **Histogrambins** | Telt waarden in gelijke of logaritmisch verdeelde bins, inclusief lege bins |
| **2D-bins** | Telt paren van waarden in een raster van bins, voor een dichtheidsplot van een grote dataset |
| **Andere dataset koppelen** | Voegt kolommen toe uit een andere dataset van jou waar een kolom overeenkomt |
| **Eerste rijen** | Behoudt alleen de eerste rijen |

Expressies gebruiken de functies en constanten van de grafiektool: `sqrt`, `exp`, `ln` (natuurlijk), `log` (grondtal 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` en meer, plus `if(condition, a, b)`, `isnull(x)` en `coalesce(x, y)`. Tekst zet je tussen aanhalingstekens: `discoverymethod == "Transit"`.

Anders dan in een grafiek is een naam hier een volledige kolomnaam. Schrijf dus `*` tussen twee namen: `a * b`. Een getal direct voor een naam vermenigvuldigt die nog steeds, zoals in `2pi`. Zet een kolom met spaties of symbolen in de naam tussen backticks: `` `mass (kg)` * 1000 ``. Een ontbrekende waarde blijft ontbreken: `pl_bmasse * 2` is leeg waar `pl_bmasse` leeg is.

Verdwijnt er bij een vernieuwing een kolom die een stap gebruikt, dan meldt het lezen van de dataset welke stap het is en waarom, en blijft de laatste goede versie staan.

## Data in gepresenteerde presentaties

Een gepresenteerde presentatie neemt de data mee die de dia's lezen: deellinks, livesessies, Presenteren, geëxporteerde HTML-bestanden en presentaties die op GitHub of Zenodo zijn gepubliceerd. Zo werkt hij offline en wacht hij nooit op een bron.

| Waar | Welke data |
| --- | --- |
| Deellinks en livesessies | De versie die de presentatie vastzet, of de nieuwste, op het moment dat iemand de pagina opent |
| Geëxporteerde HTML-bestanden, GitHub en Zenodo | De data zoals die was toen je exporteerde of publiceerde |
| PDF | Grafieken getekend met de data die de editor heeft |

Een grafiek neemt alleen de kolommen mee die hij plot, tot 200.000 rijen van een dataset. Iedereen die een deellink opent, downloadt de data die erin zit. Maak grote datasets dus kleiner met **Stappen** (behoud de kolommen en rijen die de dia nodig heeft, of verdeel ze in bins) voordat je ze deelt.

## Datasets in HTML-, p5- en plug-inelementen

HTML-embeds, p5-sketches en plug-ins lezen de datasets van een presentatie met `parallax.datasets`. Elke aanroep geeft een promise terug:

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Aanroep | Wat je krijgt |
| --- | --- |
| `list()` | De datasets van de presentatie: van elke dataset `name`, `columns`, `rowCount` en `asOf`, het moment waarop de data het laatst is opgehaald of geüpload |
| `schema(name)` | De kolommen van een dataset |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`: de gevraagde kolommen (standaard allemaal), vanaf rij `offset` |
| `load(name)` | Wordt vervuld zodra de dataset gelezen kan worden |

Je roept een dataset aan met de naam waaronder de presentatie hem koppelt. Schrijf die naam tussen aanhalingstekens in de code van het element, zoals hierboven, of in de instellingen van een plug-in. Een gepresenteerde presentatie neemt alleen de datasets mee die de elementen zo noemen, volledig, tot 200.000 rijen per dataset en in totaal 2 miljoen waarden. Aanroepen geven in de editor hetzelfde antwoord als in een gepresenteerde presentatie, dus wat op het canvas werkt, werkt ook tijdens een praatje. Een dataset die niet gekoppeld is of niet tussen aanhalingstekens wordt genoemd, wordt geweigerd met een melding die dat zegt.

## Abonnementen

| Abonnement | Live datasets | Snelste vernieuwing |
| --- | --- | --- |
| Free | 1 | Dagelijks |
| Pro | 25 | Elk uur |

Elke bewaarde versie telt mee voor je opslag. Eén ophaalactie mag maximaal 100 MB zijn.

## Zelf hosten

Live datasets staan aan in zelfgehoste Parallax en in de desktop-app. Daar worden ze vanaf je eigen computer opgehaald, en alleen zolang Parallax draait. Bij het opstarten haalt Parallax de achterstand in. Met deze instellingen bepaal je wat de server mag ophalen:

| Instelling | Wat hij doet |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Zet live datasets uit |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Laat de server ophalen uit je eigen netwerk (privéadressen, elke poort) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Haalt alleen op van deze hosts en hun subdomeinen |

Zonder `PARALLAX_FETCH_ALLOW_PRIVATE` weigert de server adressen binnen zijn eigen netwerk, ook na een omleiding, en accepteert hij alleen http en https op poort 80 en 443.
