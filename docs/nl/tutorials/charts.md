---
source: b7dcd62db6c5
---

# Staaf-, lijn-, waterval- en cirkeldiagrammen

Zet een paar getallen in een diagram zonder de dia te verlaten: typ een kleine tabel, of plak de cellen uit een spreadsheet, en Parallax tekent die als staven, lijnen, een waterval of een cirkel. Elk diagram heeft een eigen tool onder **Grafieken** in de werkbalk, en ze gebruiken allemaal hetzelfde soort tabel. Tijdens het presenteren kan een diagram zich per categorie, punt, segment of reeks opbouwen.

Voor getallen langs een x-as (metingen, de rijen van een dataset, een functie) gebruik je in plaats daarvan een [grafiek](./graphs.md).

## Staafdiagrammen

1. Open **Grafieken** in de werkbalk en klik op **Staafdiagram**.
2. De editor opent met een voorbeeld: telescooptijd per instrument over vier semesters. Bewerk de tabel links, of kies een ander voorbeeld via **Beginnen met…**: gegroepeerde kolommen uit een enquête, de antwoorden van een enquête als 100%-staven, of één reeks als kolommen.
3. Klik op **Invoegen**.

Het diagram wordt opnieuw getekend terwijl je typt. Als de tabel niet gelezen kan worden, staat in het vak eronder waarom. Wil je het later aanpassen, dubbelklik dan op het diagram of selecteer het en klik op **Staafdiagram bewerken…** in het rechterpaneel.

### De tabel

De eerste rij is de kop: een naam voor de categorieën, daarna een naam voor elke reeks. Elke rij daarna is een categorie: de naam, gevolgd door de waarden.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Scheid de cellen met komma's of met tabs (cellen die je uit een spreadsheet kopieert, hebben tabs). Zet aanhalingstekens rond een naam waarin een komma staat.
- Getallen kun je schrijven zoals je ze normaal schrijft: `$1,200`, `45%`, `−3`. Een lege cel is 0.
- Een kolom met de naam **Note**, of een willekeurige kolom met woorden, wordt een regel tekst onder het totaal van elke categorie, in de accentkleur.

Regels boven de kop bepalen de rest:

| Regel | Wat het doet |
| --- | --- |
| `title Text` | Een titel boven het diagram. |
| `format $0.00` | Hoe de getallen worden weergegeven: wat vóór het getal staat, hoeveel decimalen, wat erna komt (`0%`, `0.0 kg`, `$#,##0` met scheidingstekens voor duizendtallen). Zonder deze regel krijgen waarden evenveel decimalen als in de tabel, tot maximaal twee. |
| `colors #2B5CFF, #EE2B2B` | De kleuren van de reeksen, op volgorde. De rest komt uit het palet van het diagram. |
| `max 1` | Waar de waardeas minstens eindigt, zodat meerdere diagrammen dezelfde schaal kunnen delen. |

### Het uiterlijk

In het rechterpaneel:

- **Kleuren**: voor een donkere of een lichte dia.
- **Staven**: **Liggend** (een rij per categorie, namen links, zoals in het voorbeeld hierboven) of **Staand** (kolommen). Bij meerdere reeksen zet **Gestapeld** ze achter elkaar, geeft **Naast elkaar** elke reeks een eigen staaf, en maakt **100%** elke staaf even lang, met de delen als aandeel ervan (waarbij elk aandeel in het deel zelf staat als het past).
- **Totalen aan de uiteinden, met de notities**: het totaal van elke stapel en de bijbehorende notitie (bij naast elkaar: de waarde van elke staaf).
- **Een legenda voor de reeksen**, bovenaan.

Negatieve waarden lopen vanaf nul de andere kant op.

## Lijndiagrammen

1. Open **Grafieken** in de werkbalk en klik op **Lijndiagram**.
2. De editor opent met het aantal artikelen per jaar in drie vakgebieden, met elke lijn gelabeld aan het uiteinde. Onder **Beginnen met…** staat ook één ingekleurde lijn met een waarde bij elk punt.
3. Klik op **Invoegen**.

De tabel is dezelfde als bij een staafdiagram: de categorieën (jaren, maanden, condities) in de eerste kolom, en een kolom voor elke lijn. De categorieën staan op gelijke afstand, in de volgorde van de tabel. Laat een cel leeg voor een onderbreking in die lijn. De waardeas begint bij nul, tenzij alle waarden er ruim boven liggen.

In het rechterpaneel toont **Lijnen** de laatste waarde van elke lijn aan het uiteinde (met de naam van de lijn als er meerdere zijn), de waarde bij elk punt, of niets. **Vlak onder de lijnen kleuren** vult het gebied onder elke lijn. **Een legenda voor de lijnen** zet hun namen in plaats daarvan bovenaan.

## Watervaldiagrammen

1. Open **Grafieken** in de werkbalk en klik op **Watervaldiagram**.
2. De editor opent met de uitgaven van een subsidie in het eerste jaar. Onder **Beginnen met…** staat ook een telling van het ene jaar naar het volgende, als liggende staven.
3. Klik op **Invoegen**.

De eerste rij is het beginpunt, getekend als totaal vanaf nul. Elke rij daarna is een verandering: positief gaat omhoog, negatief omlaag, en elke staaf begint waar de vorige eindigde, verbonden door een stippellijn. Schrijf `=` als waarde van een rij voor een tussentotaal.

```
title A grant's first year
format $#,##0
Item, Amount
Award, 500000
Salaries, -310000
Equipment, -60000
Travel, -25000
Left, =
```

Stijgingen zijn groen, dalingen rood en totalen blauw; met een `colors`-regel stel je ze in die volgorde in. Kies in het rechterpaneel voor **Staand** (kolommen, de standaard) of **Liggend**, of de verandering of het totaal bij elke staaf staat (met de notities), en een legenda voor de kleuren.

## Cirkeldiagrammen

1. Open **Grafieken** in de werkbalk en klik op **Cirkeldiagram**.
2. De editor opent met het budget van een subsidie. Bewerk de tabel, of kies **Donut, met een totaal** via **Beginnen met…**.
3. Klik op **Invoegen**.

De tabel is dezelfde als bij een staafdiagram, met één rij per segment:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

Een cirkeldiagram tekent de eerste kolom met getallen; waarden van nul of minder worden weggelaten. De segmenten beginnen bovenaan en lopen met de klok mee, in de volgorde van de tabel.

In het rechterpaneel toont **Segmenten** het percentage of de waarde in elk segment (als het segment breed genoeg is), of niets. **Een donut** haalt het midden weg en zet daar het totaal. **Een legenda** zet de segmenten naast de cirkel, elk met de waarde en het aandeel.

## Stappen

Kies onder **Stappen** hoe het diagram zich tijdens het presenteren opbouwt:

- **Per categorie** (een staafdiagram): bij elke klik groeien de staven van een categorie in beeld, met het totaal.
- **Per reeks** (een staafdiagram met meerdere reeksen): bij elke klik groeien de staven van een reeks in beeld, samen met de bijbehorende vermelding in de legenda. De totalen verschijnen met de laatste reeks.
- **Punt voor punt** (een lijndiagram): bij elke klik worden de lijnen doorgetekend tot de volgende categorie. **Per lijn** tekent bij elke klik een hele lijn.
- **Per staaf** (een waterval): bij elke klik groeit een staaf in beeld, met het label.
- **Per segment** (een cirkeldiagram): bij elke klik klapt een segment open, met de bijbehorende regel in de legenda.

**Eerdere stappen dimmen** maakt wat eerder kwam minder fel. **Opbouw bekijken** bovenaan loopt de stappen door zoals de gepresenteerde dia dat doet. Selecteer het diagram om in het rechterpaneel in te stellen bij welke stap van de dia de eerste stap van het diagram komt.

## Kopiëren

**Kopiëren** in de editor geeft de tabel als CSV, voor een spreadsheet, of het diagram als SVG-afbeelding. In een pdf of een PowerPoint-bestand is het diagram een afbeelding, zoals het eruitziet bij de stap van elke pagina.
