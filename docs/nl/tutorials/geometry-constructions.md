---
source: 35cf438487b9
---

# Meetkundige constructies

Maak een constructie met passer en liniaal uit punten, lijnen en cirkels, die elk worden opgebouwd uit de voorgaande. Sleep een punt en alles wat ervan is afgeleid beweegt mee, zodat een stelling blijft gelden terwijl de figuur beweegt. Tijdens het presenteren kan de constructie zichzelf regel voor regel tekenen, elke regel met een bijschrift, en iedereen die een gedeelde presentatie bekijkt kan de punten ook verslepen. Elke constructie kun je kopiëren als tkz-euclide voor LaTeX.

## Een constructie maken

1. Open **Diagrammen** in de werkbalk en klik op **Meetkunde**.
2. De editor opent met de eerste propositie van Euclides: een gelijkzijdige driehoek op een lijnstuk. Pas die aan, of kies een andere via **Beginnen met…**: de middelloodlijn met de passer, de omgeschreven cirkel, de ingeschreven cirkel, de rechte van Euler, de stelling van Thales, de stelling van de omtrekshoek, raaklijnen vanuit een punt of een lege figuur.
3. Klik op **Invoegen**.

Wil je de constructie later wijzigen, dubbelklik dan op de figuur, of selecteer haar en klik op **Meetkunde bewerken…** in het rechterpaneel.

## Tekenen met de gereedschappen

Kies links een gereedschap en klik dan op de figuur. Elk gereedschap verwerkt zijn klikken op volgorde, en de regel bovenaan zegt waar je vervolgens moet klikken. Waar je klikt, bepaalt het punt:

- Op een punt gebruikt het dat punt.
- Waar twee lijnen of cirkels elkaar snijden, maakt het hun snijpunt.
- Op een lijn of cirkel maakt het een punt dat erop blijft.
- Ergens anders maakt het een vrij punt.

Terwijl een gereedschap op de laatste klik wacht, volgt een vaag voorbeeld de aanwijzer. Met **Esc** begint het gereedschap opnieuw.

| Gereedschap | Klik |
|---|---|
| **Verplaatsen** | Sleep een punt. Blauwe punten zijn vrij; groene glijden over de lijn of cirkel waarop ze liggen. Sleep over een lege plek om te pannen en scrol om te zoomen. |
| **Punt** | Overal |
| **Snijpunt** | Twee lijnen of cirkels, de tweede dicht bij het gewenste snijpunt |
| **Midden** | Twee punten |
| **Lijnstuk**, **Lijn**, **Halfrechte** | Twee punten (bij een halfrechte eerst het beginpunt) |
| **Loodlijn**, **Evenwijdige** | Een lijn, dan het punt waar de nieuwe lijn doorheen gaat |
| **Middelloodlijn** | Twee punten |
| **Bissectrice**, **Hoek** | Een punt op het ene been, het hoekpunt, een punt op het andere been |
| **Cirkel** | Het middelpunt, dan een punt waar de cirkel doorheen gaat |
| **Cirkel door 3 punten** | Drie punten |
| **Veelhoek** | De hoekpunten, dan opnieuw het eerste |
| **Afstand** | Twee punten |
| **Verwijderen** | Iets om te verwijderen, samen met alles wat ervan is afgeleid |

De overige punten zijn afgeleid van eerdere punten en bewegen dus alleen als die bewegen. Hoeken worden in graden weergegeven, met een vierkantje bij een rechte hoek. **Ongedaan maken**, **Opnieuw** (Ctrl+Z, Ctrl+Shift+Z) en **Passend maken**, dat de hele figuur in beeld brengt, staan bovenaan.

## De constructie

Het tabblad **Constructie** somt alle objecten op volgorde op, in woorden: "C is het snijpunt van c en d". Klik op een object om het te selecteren en stel dan de kleur en het label in, of het een **Hulplijn** is (dun en gestippeld getekend, zoals passerbogen) en of het **Verborgen** is. Met **Delete** of **Backspace** verwijder je het geselecteerde object. Een object dat in de huidige stand van de figuur niet kan bestaan, zoals een raaklijn vanuit een punt binnen de cirkel, wordt doorgestreept en pas getekend zodra het wel kan.

## Het script

Het tabblad **Script** toont dezelfde constructie als tekst, één object per regel, met de Engelse opdrachtnamen van GeoGebra. Bewerk de tekst en klik op **Toepassen**:

```
A = Point(-2, -1.5)
B = Point(2, -1.5)
s = Segment(A, B)
c = Circle(A, B) {construction}
d = Circle(B, A) {construction}
C = Intersect(c, d, 0)
t = Polygon(A, B, C)
α = Angle(B, A, C)
```

| Opdracht | Maakt |
|---|---|
| `Point(x, y)` | Een vrij punt |
| `PointOn(c, t)` | Een punt op een lijn of cirkel: op een cirkel is `t` de hoek in radialen; op een lijn is 0 het eerste punt en 1 het tweede |
| `Intersect(a, b, n)` | Het snijpunt van twee lijnen of cirkels; `n` (0 of 1) kiest welk van twee snijpunten |
| `Midpoint(A, B)` | Het midden |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Een lijnstuk, een lijn, een halfrechte vanuit A door B |
| `Circle(O, A)` | De cirkel met middelpunt O door A |
| `Circle(A, B, C)` | De cirkel door drie punten |
| `Perpendicular(P, l)`, `Parallel(P, l)` | De lijn door P loodrecht op of evenwijdig aan `l`; `Perpendicular(P, A, B)` gebruikt de lijn AB |
| `PerpendicularBisector(A, B)` | De middelloodlijn |
| `AngleBisector(A, B, C)` | De bissectrice van de hoek bij B |
| `Polygon(A, B, C, …)` | Een gevulde veelhoek |
| `Angle(A, B, C)` | De hoek bij B, in graden |
| `Distance(A, B)` | De afstand, naast het lijnstuk geschreven |

Een naam begint met een letter, ook een Griekse, gevolgd door letters, cijfers, `_` of `'`. Namen als `P1` en `M_a` krijgen het label P₁ en Mₐ. Na een regel, tussen accolades:

- `{construction}` tekent het als hulplijn.
- `{hidden}` tekent het niet, maar wat ervan is afgeleid wel.
- `{dashed}` tekent het gestippeld.
- `{color=red}`: red, blue, green, yellow of purple, afgestemd op de kleuren van de figuur, of een hexkleur zoals `#e07000`.
- `{label=P'}` geeft het een label in TeX; `{label}` geeft een lijn of cirkel haar naam als label; `{label=none}` laat een punt zonder label.

Combineer ze met komma's: `{construction, color=blue}`. Als een regel niet te lezen is, zegt de editor welke en waarom, en kun je pas toepassen als dat wel lukt.

## Stap voor stap opbouwen

In het tabblad **Stappen** toont elke stap de constructie tot en met een van haar objecten, en wat nieuw is tekent zichzelf: lijnen worden van begin tot eind getrokken, cirkels draaien rond zoals met een passer, en punten en labels verschijnen geleidelijk.

- **Eén stap per regel** maakt een stap voor elk object na de punten waarmee de figuur begint. Een sjabloon begint zo.
- **Getoond vóór de eerste** bepaalt hoeveel objecten er al staan als de dia opent.
- Het nummer van een stap is het laatste object dat die stap toont; wijzig het om meerdere objecten tegelijk te tonen.
- Het **bijschrift** van een stap staat onder de figuur. Laat je het leeg, dan zegt het wat het laatste object van de stap is, zoals in het tabblad Constructie. Zet **Bijschriften onder de figuur** uit voor helemaal geen bijschriften.
- **Een laatste stap die de hulplijnen verbergt** eindigt met de afgewerkte figuur, zonder hulplijnen.

Klik op **Voorbeeld van de opbouw** om de stappen te doorlopen zoals in de gepresenteerde dia (→ en ←). Met **Eerste stap bij diastap**, in het rechterpaneel, plaats je de stappen tussen de andere animaties van de dia.

Het canvas toont altijd de hele constructie. In een pdf krijgt elke stap een eigen pagina.

## Slepen tijdens het presenteren

In een gepresenteerde of gedeelde presentatie kan iedereen bij elke stap de blauwe en groene punten verslepen, en de figuur volgt zoals in de editor. Op een touchscreen versleept een vinger op de figuur een punt in plaats van naar een andere dia te gaan. Als de dia opnieuw wordt getoond, staat de figuur weer zoals ze is opgeslagen.

## Assen, raster en kleuren

In het tabblad **Figuur** of het rechterpaneel:

- **Assen** voorziet de x- en y-as van getallen.
- **Raster** tekent een raster, en vrije punten klikken erop vast, in de editor en tijdens het presenteren.
- **Voor een donkere dia** en **Voor een lichte dia** stellen de kleuren in. Een nieuwe figuur past zich aan de dia aan waarop ze staat.

Als je het element op de dia van grootte verandert, wordt de figuur nooit uitgerekt: de breedte bepaalt de schaal, en een hoger vak toont meer boven en onder.

## Kopiëren

- **tkz-euclide kopiëren**, in het rechterpaneel of in het tabblad Figuur van de editor, kopieert de figuur als LaTeX voor het pakket [tkz-euclide](https://ctan.org/pkg/tkz-euclide). De constructie zelf blijft behouden, zodat het verplaatsen van een punt in de LaTeX de rest meeneemt, en ze wordt bijgesneden tot hetzelfde beeld als op de dia.
- **Script**, in het tabblad Figuur, kopieert de tekst van de constructie.
- Bij export naar **PowerPoint (.pptx)** komt de figuur als afbeelding op haar dia.
