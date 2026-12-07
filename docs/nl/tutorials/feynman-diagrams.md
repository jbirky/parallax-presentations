---
source: 10e9e11a6e0e
---

# Feynman-diagrammen

Teken Feynman-diagrammen met vertices en propagatorlijnen, bouw ze tijdens je presentatie lijn voor lijn op en kopieer hetzelfde diagram als TikZ-Feynman-code naar een artikel.

## Een diagram maken

1. Open **Diagrammen** in de werkbalk en klik op **Feynman-diagram**.
2. De editor opent met e⁺e⁻ → μ⁺μ⁻ getekend. Pas het aan, kies een ander proces bij **Beginnen met…** of kies **Leeg**.
3. Klik op **Invoegen**.

Wil je het later aanpassen, dubbelklik dan op het diagram, of selecteer het en klik in het rechterpaneel op **Diagram bewerken…**.

## Tekenen

In de linkerkolom staan de lijnstijlen. Kies er een (of druk op de bijbehorende toets) en sleep tussen twee punten op het canvas:

| Stijl | Toets | Meestal |
|---|---|---|
| Fermion | `F` | e, μ, q, t |
| Antifermion | `A` | e⁺, antiquarks |
| Foton | `P` | γ, Z, W |
| Geladen boson | | W⁺, W⁻ |
| Gluon | `G` | g |
| Scalair | `S` | H, φ, π⁰ |
| Geladen scalair | | H⁺, π⁺, K⁺ |
| Geest | | Faddeev-Popov-geesten |
| Graviton | | gravitonen |
| Gewoon | | elke lijn, of een Majorana-lijn |
| Dubbel | | zware quarks, samengestelde toestanden |

- Nieuwe uiteinden springen naar een raster van een kwart centimeter. Houd `Alt` ingedrukt om buiten het raster te tekenen.
- Als je een sleepbeweging op een vertex eindigt, wordt de lijn daaraan verbonden.
- Als je vanuit het midden van een lijn sleept, wordt de lijn daar gesplitst. Zo koppel je een foton aan een elektronlijn.
- Een tweede lijn tussen dezelfde twee vertices buigt weg van de eerste, dus een lus teken je met twee sleepbewegingen.
- Klik je op een lijn terwijl er een stijl gekozen is, dan krijgt de lijn die stijl.

Met **Selecteren** (`V`):

- Sleep een vertex om die te verplaatsen. Zet je hem neer op een andere vertex, dan worden de twee samengevoegd.
- Sleep een lijn om die samen met de uiteinden te verplaatsen.
- Een geselecteerde lijn heeft in het midden een rond handvat. Sleep het om de lijn tot een boog te buigen; de lijn springt naar recht en naar een halve cirkel. Bij een lus draai je de lus met het handvat en pas je de grootte aan.
- `Delete` verwijdert de selectie. Met `Ctrl+Z` en `Ctrl+Shift+Z` maak je iets ongedaan en voer je het opnieuw uit.

**Spiegelen** spiegelt het diagram van links naar rechts, waardoor de tijd omkeert. **Draaien** draait het een kwartslag, van een s-kanaalbeeld naar een t-kanaalbeeld. **Passend maken** past de weergave aan het diagram aan.

## Lijnen en vertices

Selecteer een lijn om de stijl te wijzigen, de lijn om te keren (waardoor de pijl omdraait), recht te maken, een label en een impulspijl te geven, een kleur te geven of de stap te kiezen waarop de lijn verschijnt. Labels zijn TeX, zoals `e^-`, `\gamma` of `\bar{\nu}_e`, en met de chips onder elk veld vul je de gebruikelijke in.

Selecteer een vertex om er een stijl aan te geven (een stip, een blob voor een lus- of effectieve vertex, een gekruiste stip voor een tegenterm, een lege stip of een vierkant), een label en een positie, of om er een lus aan toe te voegen die bij dezelfde vertex terugkomt. **Auto** tekent een stip waar drie of meer lijnen samenkomen en verder niets.

Als er niets geselecteerd is, controleert het rechterpaneel het diagram: het omcirkelt elke vertex waar de fermionpijlen niet doorlopen, met evenveel pijlen erin als eruit. Dat betekent meestal dat een lijn omgekeerd is. Een effectieve vertex kun je zo laten.

## Opbouwen tijdens het presenteren

Elke lijn heeft een stap waarop ze verschijnt. Lijnen met **Vanaf het begin** zijn zichtbaar zodra de dia opent; een lijn bij stap 1 wordt getekend bij de eerste keer dat je op → drukt, enzovoort. Een vertex verschijnt samen met zijn eerste lijn, tenzij je hem een eigen stap geeft.

- **Nummeren op tijd** geeft de lijnen stappen van links naar rechts.
- Elke stap kan een bijschrift hebben, dat onder het diagram staat vanaf die stap tot het volgende bijschrift.
- **Eerste stap bij diastap** stemt de stappen van het diagram af op de andere fragmenten van de dia. Bij 2 valt de eerste stap van het diagram samen met de tweede stap van de dia.
- **Eerdere stappen dimmen** maakt wat al getekend is minder fel, zodat de nieuwe lijnen opvallen.
- **Opbouw bekijken** in de editor doorloopt het diagram stap voor stap, zoals op de dia.

Het canvas toont altijd het hele diagram met het laatste bijschrift. Een afgedrukte pdf heeft een pagina voor elke stap.

## TikZ-Feynman

**TikZ-Feynman kopiëren** (in de editor en in het rechterpaneel) kopieert het diagram als TikZ-Feynman-code, met elke vertex op zijn positie, zodat het met pdfLaTeX compileert en geen LuaLaTeX-layout nodig heeft:

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

Gebogen lijnen zijn in Parallax cirkelbogen. TikZ tekent `bend left` als een kromme die dicht bij een boog ligt maar er niet precies een is, dus een gebogen lijn die geen halve cirkel is, kan er in LaTeX iets anders uitzien.

Bij export naar PowerPoint wordt het diagram als afbeelding getekend, met de labels als platte tekst in plaats van KaTeX.
