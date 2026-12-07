---
source: 14b752270ddd
---

# Logische schakelingen

Teken logische schakelingen met poorten, ingangen, uitgangen, klokken en flipflops, en de dia toont elk signaal zoals het is: zet een ingang om of laat de klok tikken bij een stap, zie de verandering door de poorten lopen, en houd de waarheidstabel naast de schakeling met de huidige rij opgelicht. Dezelfde schakeling kopieer je naar een artikel als CircuiTikZ, en de waarheidstabel als LaTeX-tabular.

## Een schakeling maken

1. Open **Diagrammen** in de werkbalk en klik op **Logische poorten**.
2. De editor opent met een halve opteller. Pas die aan, kies een andere schakeling via **Beginnen met…** of kies **Leeg**.
3. Klik op **Invoegen**.

Om de schakeling later aan te passen, dubbelklik je erop, of selecteer je haar en klik je op **Logische schakeling bewerken…** in het rechterpaneel.

## Plaatsen en verbinden

In de linkerkolom staan de onderdelen. Kies er een (of druk op de bijbehorende toets) en klik om het te plaatsen:

| Onderdeel | Toets | Uitgang |
|---|---|---|
| Ingang | `I` | de eigen waarde |
| Uitgang | `O` | licht op bij 1 |
| Klok | `K` | tikt bij elke stap |
| AND | `A` | 1 als alle ingangen 1 zijn |
| OR | `R` | 1 als er minstens één 1 is |
| NOT | `N` | het omgekeerde |
| NAND, NOR | | het omgekeerde van AND, OR |
| XOR | `X` | 1 als een oneven aantal 1 is |
| XNOR | | 1 als een even aantal 1 is |
| Buffer | | hetzelfde |
| D-flipflop | `F` | D, overgenomen als de klok stijgt |

- AND, OR, NAND, NOR, XOR en XNOR hebben twee tot vier ingangen. Wijzig het aantal in het rechterpaneel.
- Sleep met **Draad** (`W`) van een aansluiting naar een aansluiting. Draden lopen horizontaal, verticaal en weer horizontaal. Een sleepbeweging die op een draad begint of eindigt, maakt daar een knooppunt, met een stip.
- Sleep met **Selecteren** (`V`) een onderdeel of knooppunt om het te verplaatsen; de draden volgen mee. Selecteer een draad en sleep aan de ronde greep om het verticale stuk te verplaatsen.
- Klik op het vakje van een ingang om het op 0 of 1 te zetten; de schakeling volgt meteen.
- `Delete` verwijdert de selectie. `Ctrl+Z` en `Ctrl+Shift+Z` maken ongedaan en voeren opnieuw uit.

## Signalen

Elke draad toont zijn signaal: groen voor 1, grijs voor 0 en gestippeld oranje voor onbekend, zoals bij een ingang die nergens op is aangesloten of een latch die nog niet is gezet. Uitgangen lichten op bij 1 en ingangen tonen hun waarde. Zet de kleuren uit met **Draden kleuren naar signaal**.

- Een poort beslist zelf als één ingang de uitkomst al bepaalt: een 0 op een AND geeft 0, ook als de andere ingang onbekend is.
- Latches en flipflops onthouden hun waarde van de ene stap naar de volgende. Een D-flipflop neemt D over als de klok stijgt.
- Het paneel Diagram waarschuwt voor ingangen die nergens op zijn aangesloten, een draad die wordt aangestuurd door twee uitgangen die het oneens zijn, en een lus die nooit stabiliseert (een oneven ring van inverters), die als onbekend wordt getoond.

## Waarheidstabellen

Een schakeling zonder flipflops, klokken of terugkoppeling, en met hoogstens zes ingangen, heeft een waarheidstabel, berekend door elke combinatie van ingangen te proberen. Je vindt die in het paneel Diagram, met de rij voor de huidige ingangen opgelicht. Vink **Op de dia tonen** aan om de tabel naast de schakeling te tekenen; de opgelichte rij volgt dan de ingangen als ze omschakelen. **Kopiëren als LaTeX** kopieert de tabel als tabular.

De ingangen vormen de kolommen van de tabel, van boven naar beneden in de schakeling, en de uitgangen ook.

## Opbouwen tijdens het presenteren

- Een ingang begint op 0 of 1 en schakelt om bij de stappen die je opgeeft, zoals `1, 3`.
- Een klok is hoog bij de eerste stap, laag bij de volgende, enzovoort, tot hij stopt.
- Onderdelen en draden kunnen bij een stap verschijnen, en elke stap kan een bijschrift hebben.
- Als een ingang omschakelt, verschijnt de nieuwe waarde van elke draad na die van de draden ervoor in de logica, zodat de verandering door de poorten loopt.
- **Eerste stap bij diastap** stemt de stappen van de schakeling af op de andere fragmenten van de dia.
- **Opbouw bekijken** in de editor doorloopt de schakeling zoals de dia dat zal doen.

Het canvas toont de schakeling zoals de dia begint, met alle onderdelen getekend. Een afgedrukte pdf heeft een pagina per stap, met de signalen van die stap.

## CircuiTikZ

**CircuiTikZ kopiëren** kopieert de schakeling met elke poort als CircuiTikZ-logicapoort op haar plek, en elke draad getekend tussen hun ankerpunten:

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

CircuiTikZ tekent zijn poorten op een eigen formaat, dus de afstanden kunnen iets afwijken van de dia. Controleer de aansluitingen van een D-flipflop met jouw versie van CircuiTikZ: de export gebruikt pin 1 voor D, pin 3 voor de klok, pin 6 voor Q en pin 4 voor Q̄.

Bij export naar PowerPoint wordt de schakeling als afbeelding getekend, zoals de dia begint, met de labels als gewone tekst.
