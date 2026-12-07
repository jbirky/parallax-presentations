---
source: c24d63738436
---

# Timingdiagrammen

Teken golfvormen van klokken, signalen en bussen met een paar regels WaveJSON, het formaat van [WaveDrom](https://wavedrom.com) dat ook in datasheets voor hardware en in cursusmateriaal wordt gebruikt. Tijdens het presenteren kunnen de golfvormen cyclus voor cyclus verschijnen, met een cursor aan de rand en een bijschrift bij elke stap. WaveDrom tekent ook de bitvelden van een register.

## Er een maken

1. Open **Diagrammen** in de werkbalk en klik op **Timingdiagram**.
2. De editor opent met een klok, een databus en een handshake met request en acknowledge. Bewerk de WaveJSON links, of kies een ander diagram bij **Beginnen met…**: een SPI-byte, I²C, een UART-frame, een valid-en-ready-handshake in AXI-stijl, een pipeline of de velden van een RISC-V-instructie.
3. Klik op **Invoegen**.

Het diagram rechts wordt opnieuw getekend terwijl je typt. Als de WaveJSON niet gelezen kan worden, staat in de regel eronder waarom en op welke regel.

Wil je het later wijzigen, dubbelklik dan op het diagram of selecteer het en klik in het rechterpaneel op **Timingdiagram bewerken…**.

## WaveJSON schrijven

Een diagram is een lijst signalen, elk met een naam en een golfvorm, met één teken per cyclus:

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Teken | Tekent |
|---|---|
| `p` `n` | Een klok die aan het begin van elke cyclus stijgt of daalt; `P` `N` voegen een pijl toe aan de flank |
| `0` `1` | Laag of hoog |
| `l` `h` | Laag of hoog met een scherpe flank, zoals bij een klok |
| `x` | Onbekend |
| `z` | Hoogohmig |
| `=` en `2` tot `9` | Een waarde op een bus, met labels uit de `data`-lijst van het signaal, op volgorde; het cijfer bepaalt de kleur |
| `.` | Hetzelfde als de vorige cyclus |
| `\|` | Een onderbreking, voor weggelaten tijd |
| `u` `d` | Pull-up of pull-down |

Wat je verder kunt schrijven:

- `{}` laat een lege rij; `['Name', signal, signal]` zet signalen in een groep met een label.
- `period: 2` rekt de cycli van een signaal op; `phase: 0.5` verschuift het.
- `node: '..a...'` geeft gebeurtenissen een naam, en `edge: ['a~>b label']` tekent een pijl ertussen: `->` recht, `~>` gebogen, `-|>` haaks, `<->` in beide richtingen.
- `head: { text: 'Title', tick: 0 }` voegt een titel toe en nummert de cycli; `foot` zet tekst eronder.
- `config: { hscale: 2 }` maakt elke cyclus breder.

Sleutels hebben geen aanhalingstekens nodig, strings mogen enkele aanhalingstekens gebruiken en een lijst mag op een komma eindigen, net als in de editor van WaveDrom zelf. De [tutorial](https://wavedrom.com/tutorial.html) van WaveDrom beschrijft alle mogelijkheden.

### Registers

Een lijst velden onder `reg` tekent een register, met de minst significante bits rechts:

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Kleuren

**Voor een donkere dia** tekent met het donkere thema van WaveDrom; **Voor een lichte dia** met het gewone. Een nieuw diagram past bij de dia waarop het staat. Je wijzigt dit in de editor of in het rechterpaneel.

## Cyclus voor cyclus onthullen

Bij **Stappen** in de editor toont elke stap de golfvormen tot een bepaalde cyclus:

- **Stap toevoegen** onthult één cyclus meer dan de vorige stap; typ een andere cyclus om dat te wijzigen. Een stap kan halverwege een cyclus stoppen (2.5).
- **Een stap elke _n_ cycli** maakt een stap voor elke _n_ cycli, tot het einde.
- **Vóór de eerste tonen** bepaalt hoeveel er te zien is als de dia opent. Bij 0 zijn alleen de signaalnamen te zien.
- Geef een stap een **bijschrift**, dan verschijnt het vanaf die stap onder het diagram, tot het bijschrift van een latere stap het vervangt.
- **Een cursor waar de golfvormen stoppen** tekent een gestippelde lijn aan de rand van wat te zien is.

Klik op **Opbouw bekijken** om er stap voor stap doorheen te gaan zoals in de presentatie (→ en ←). Met **Eerste stap bij diastap**, in het rechterpaneel, plaats je de stappen tussen de andere animaties van de dia.

Het canvas toont altijd alle cycli. In een pdf krijgt elke stap een eigen pagina. Registers hebben geen stappen.

## Exporteren

- **WaveJSON kopiëren**, in het rechterpaneel of de editor, kopieert de bron, die ook opent in de [editor van WaveDrom](https://wavedrom.com/editor.html).
- **SVG**, in de editor, kopieert de tekening als de tekst van een SVG-bestand, voor een artikel of een datasheet.
- Bij export naar **PowerPoint (.pptx)** komt het diagram als afbeelding op de dia.

WaveDrom is gemaakt door Aliaksei Chapyzhenka en anderen, onder de MIT-licentie.
