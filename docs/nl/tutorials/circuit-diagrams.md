---
source: d48db9ab567b
---

# Schakelschema's

Teken schakelschema's met onderdelen op een raster, laat de stroom erdoorheen lopen en zie wat de meters aangeven, bouw ze stap voor stap op tijdens het presenteren, en kopieer hetzelfde schema als CircuiTikZ-code naar een artikel.

## Een schema maken

1. Open **Diagrammen** in de werkbalk en klik op **Circuit**.
2. De editor opent met een getekende batterij, schakelaar, weerstand en lampje. Pas het aan, kies een ander schema via **Beginnen met…**, of kies **Leeg**.
3. Klik op **Invoegen**.

Om het later te wijzigen, dubbelklik je op het schema, of selecteer je het en klik je op **Circuit bewerken…** in het rechterpaneel.

## Tekenen

In de linkerkolom staan de onderdelen. Kies er een (of druk op de bijbehorende toets) en sleep tussen twee punten op het canvas:

| Onderdeel | Toets | Waarde |
|---|---|---|
| Draad | `W` | |
| Weerstand | `R` | ohm |
| Condensator | `C` | farad |
| Spoel | `L` | henry |
| Batterij | `B` | volt |
| Gelijkspanningsbron | `E` | volt |
| Wisselspanningsbron | | volt |
| Stroombron | `I` | ampère |
| Schakelaar | `S` | |
| Diode | `D` | |
| Lampje | `X` | ohm |
| Ampèremeter | `A` | |
| Voltmeter | `M` | |
| Aarde | `G` | |

- Punten springen naar een raster van een halve centimeter. Houd `Alt` ingedrukt om buiten het raster te tekenen.
- Een schuin gesleepte draad maakt één rechte hoek, eerst horizontaal als hij breder dan hoog is. Houd `Shift` ingedrukt voor een rechte schuine draad, zoals in een brug.
- Als je met een gekozen onderdeel op een draad klikt, wordt die draad dat onderdeel. Zo kun je een schema eerst als een lus van draden tekenen en de onderdelen daarna invullen.
- Klikken op een leeg punt plaatst een onderdeel van 2 cm lang.
- Een sleepbeweging die midden op een draad begint of eindigt, splitst de draad daar en maakt een knooppunt.
- Met **Aarde** klik je op een hoekpunt of een draad om die daar te aarden. Alle aardpunten zijn hetzelfde punt.

Met **Selecteren** (`V`):

- Sleep een hoekpunt of onderdeel om het te verplaatsen. Zet een hoekpunt op een ander neer om ze te verbinden.
- `Delete` verwijdert de selectie. Een hoekpunt waar niets meer aan vastzit, verdwijnt ook.
- `Ctrl+Z` en `Ctrl+Shift+Z` maken ongedaan en voeren opnieuw uit.

## Onderdelen en hoekpunten

Selecteer een onderdeel om te wijzigen wat het is, het om te keren, het label en de waarde van kant te laten wisselen, het een label, een waarde, een stroompijl of spanningstekens te geven, of de stap te kiezen waarop het verschijnt.

- Een batterij of bron loopt van de negatieve naar de positieve pool, en een diode van anode naar kathode. **Omkeren** draait hem om.
- Waarden accepteren SI-voorvoegsels: `4.7k`, `100n`, `2.2µ` (of `2.2u`). Ze worden met hun eenheid getoond, zoals 4,7 kΩ.
- Een schakelaar kan gesloten beginnen en bij een stap openen of sluiten.

Selecteer een hoekpunt om het een markering te geven (een stip, of een open cirkel voor een aansluitpunt), het in elke richting te aarden of het een label te geven. **Auto** zet een stip waar drie of meer verbindingen samenkomen.

## Stroom en meterwaarden

Parallax rekent het schema door terwijl je tekent: de spanning op elk punt en de stroom door elk onderdeel, zodra alles tot rust is gekomen (de stationaire gelijkstroomtoestand).

- Stipjes lopen langs de draden en onderdelen in de richting van de conventionele stroom, sneller waar meer stroom loopt.
- Een lampje gloeit naar het vermogen dat het opneemt.
- Ampèremeters en voltmeters tonen wat ze meten.
- Als je een onderdeel selecteert, zie je de stroom erdoor en de spanning erover. Als je een hoekpunt selecteert, zie je de spanning daar.

Zet dit uit met **Stroom tonen** en **Meterwaarden tonen** in het paneel Circuit van de editor of in het rechterpaneel. Condensatoren gelden als open en spoelen als draden, zoals ze zijn zodra alles tot rust is gekomen, en wisselspanningsbronnen gelden als 0 V. Een diode geleidt met een spanningsval van 0,7 V of helemaal niet.

Het paneel Circuit waarschuwt voor losse eindjes (een draaduiteinde dat nergens op aangesloten is) en voor een bron die is kortgesloten door een draad, een gesloten schakelaar of een ampèremeter.

## Opbouwen tijdens het presenteren

Elk onderdeel heeft de stap waarop het verschijnt, en een schakelaar kan bij een stap omzetten. Bij elke stap rekent Parallax alleen door wat er tot dan toe getekend is, met elke schakelaar zoals die op dat moment staat. Zo kan een dia laten zien hoe de stroom in een schema toeneemt naarmate er takken bijkomen, of hoe hij gaat lopen als een schakelaar sluit.

- Elke stap kan een bijschrift hebben, dat vanaf die stap onder het schema staat tot het volgende bijschrift.
- **Eerste stap bij diastap** stemt de stappen van het schema af op de andere fragmenten van de dia.
- **Eerdere stappen dimmen** maakt wat al getekend is minder fel. Dit staat uit tenzij je het aanzet, omdat de stroom ook door de eerdere delen loopt.
- **Opbouw bekijken** in de editor doorloopt het schema stap voor stap, zoals de dia dat zal doen.

Het canvas toont het schema zoals het eindigt, met stilstaande stipjes; ze bewegen tijdens het presenteren. Een afgedrukte pdf heeft een pagina per stap, met de meterwaarden van die stap.

## CircuiTikZ

**CircuiTikZ kopiëren** (in de editor en in het rechterpaneel) kopieert het schema als CircuiTikZ-code, met elk onderdeel als een pad tussen zijn twee punten:

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

Bronnen worden geschreven van hun negatieve naar hun positieve pool. CircuiTikZ heeft tussen versies veranderd hoe het de polariteit van een bron tekent, dus controleer je versie (de optie `voltage dir`) als een bron omgekeerd uitvalt.

Bij export naar PowerPoint wordt het schema als afbeelding getekend, zoals het eindigt, met de labels als platte tekst in plaats van KaTeX.
