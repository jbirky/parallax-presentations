---
source: 6bac49c3fe58
---

# Muzieknotatie

Zet een melodie, een toonladder, een akkoordenschema of een pianostuk op een dia, netjes op notenbalken gezet. Je schrijft het in [ABC-notatie](https://abcnotation.com/wiki/abc:standard:v2.1), de platte-tekstnotatie van verzamelingen volksmuziek, zodat je een melodie daaruit ongewijzigd kunt plakken. Tijdens het presenteren kan de partituur maat voor maat of regel voor regel verschijnen, en met een afspeelknop speel je hem af terwijl elke noot oplicht zodra hij klinkt.

## Een partituur maken

1. Open **Diagrammen** in de werkbalk en klik op **Muzieknotatie**.
2. De editor opent met een melodie met liedtekst. Bewerk de tekst links of kies een andere partituur bij **Beginnen met…**: een majeurtoonladder, een I–IV–V–I-akkoordenschema, een menuet op een pianosysteem, nootwaarden en rusten, dynamiek en articulatie, of een volksmelodie met herhalingen en een eerste en tweede volta.
3. Klik op **Afspelen** om hem te beluisteren en daarna op **Invoegen**.

De partituur wordt bijgewerkt terwijl je typt. Kan een regel niet worden gelezen, dan staat in het vak onder de tekst welke regel en waarom.

Wil je hem later wijzigen, dubbelklik dan op de partituur of selecteer hem en klik op **Partituur bewerken…** in het rechterpaneel.

## Een partituur schrijven

Eerst een kop met één veld per regel, die eindigt met de toonsoort, en daarna de muziek:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Veld | Betekenis |
|---|---|
| `T:` | De titel (een tweede `T:` is een ondertitel) |
| `C:` | De componist, rechts |
| `M:` | De maatsoort: `4/4`, `3/4`, `6/8`, `C` (vierkwartsmaat), `C\|` (alla breve) |
| `L:` | Hoe lang een gewone noot is: met `1/4` is `C` een kwartnoot, met `1/8` een achtste noot |
| `Q:` | Het tempo, boven de partituur getoond en gebruikt bij het afspelen: `Q:1/4=120` of `Q:"Allegro" 1/4=120` |
| `K:` | De toonsoort, als laatste: `C`, `G`, `Bb`, `F#m`, `D dor` (ook modi). Voeg `bass`, `alto`, `tenor` of `treble-8` toe voor een andere sleutel |

Elke regel muziek wordt een regel van de partituur.

### Noten

| Je schrijft | Je krijgt |
|---|---|
| `C D E F G A B` | Het octaaf vanaf de centrale C omhoog |
| `c d e` · `c'` · `C,` | Een octaaf hoger · twee hoger · één lager |
| `^F` `_B` `=E` `^^F` | Kruis, mol, herstellingsteken, dubbelkruis |
| `A2` `A/` `A3/2` `A/4` | Twee keer zo lang, de helft, anderhalf keer, een kwart |
| `A>B` · `A<B` | A gepunteerd en B kort · andersom |
| `z` `z2` `Z` | Rusten; `Z` is een rust voor de hele maat |
| `[CEG]2` | Een akkoord |
| `A-A` | Een overbinding |
| `(ABc)` | Een legatoboog |
| `(3ABc` | Een triool (ook `(5` en dergelijke) |

Noten die je zonder spatie aan elkaar schrijft, worden met een balk verbonden: `ABcd` is één groep van vier achtsten, `AB cd` zijn twee paren. Verplaatsingstekens worden getoond zoals je ze schrijft en gelden tot het einde van de maat, zoals in gedrukte muziek. De kruisen en mollen van de toonsoort worden automatisch toegepast.

### Maatstrepen, herhalingen en volta's

`|` een maatstreep, `||` een dubbele maatstreep, `|]` het einde, `|:` en `:|` herhalingen (`::` beide tegelijk). Volta's: `|1 … :|2 … ||`.

### Akkoordsymbolen, tekst en tekens

- `"Am7"A` zet een akkoordsymbool boven de noot; `"^rit."A` zet tekst erboven, `"_dolce"A` eronder.
- Voor een noot: `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Dynamiek: `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` en dergelijke, onder de notenbalk.
- Vorken: `!<(!` waar een crescendo begint en `!<)!` waar het eindigt; `!>(!` en `!>)!` voor een diminuendo.
- `w:` onder een regel muziek geeft de liedtekst, één lettergreep per noot: met koppeltekens verdeel je een woord over noten, `_` houdt een lettergreep aan over nog een noot, `*` slaat een noot over en `|` springt naar de volgende maat.

### Meer dan één notenbalk

Geef elke stem een naam met `V:` en begin elke regel van die stem met `[V:naam]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Een stem in de vioolsleutel boven een stem in de bassleutel wordt met een accolade verbonden tot een pianosysteem, met maatstrepen door beide. Andere groepen, zoals de vier partijen van een koor, worden met een rechte haak verbonden. Met `name="Soprano"` geef je een notenbalk een label.

Een regel `K:` of `M:` tussen regels muziek verandert vanaf daar de toonsoort of maatsoort, en `K: bass` verandert de sleutel.

Voorslagen (`{g}`) en stemoverlays (`&`) worden nog niet getekend.

## Uiterlijk

- **Kleuren**: voor een donkere of een lichte dia. Een nieuwe partituur past zich aan de dia aan waarop hij staat.
- **Nootnamen**: letters (C D E, met kruisen en mollen) of solmisatie (do re mi) onder elke noot, om te leren noten lezen.

## Stap voor stap tonen

Kies in de editor bij **Stappen** voor **Per maat** of **Per regel**. Elke klik toont dan de volgende maat (of regel) op alle notenbalken tegelijk. **Eerdere stappen vervagen** dimt wat al wordt getoond.

Klik op **Opbouw bekijken** om de stappen te doorlopen zoals de gepresenteerde dia dat doet (→ en ←). Met **Eerste stap bij diastap**, in het rechterpaneel, plaats je de stappen tussen de andere animaties van de dia.

Het canvas toont altijd de hele partituur. In een PDF krijgt elke stap een eigen pagina.

## Afspelen

**Afspelen** in de editor speelt de partituur af in het tempo van `Q:` (100 kwartnoten per minuut als dat ontbreekt) en laat elke noot oplichten zodra hij klinkt. Herhalingen en eerste en tweede volta's worden gespeeld zoals ze geschreven zijn, en overgebonden noten worden aangehouden.

Tijdens het presenteren staat rechtsboven in de partituur een ronde afspeelknop. Klik erop om af te spelen en nogmaals om te stoppen. Naar een andere dia gaan stopt het afspelen ook. Vink **Afspeelknop tijdens presenteren** in het rechterpaneel uit om de knop weg te laten. Toetsen wisselen nog steeds alleen van dia.

## Overnemen in andere programma's

- **ABC kopiëren**, in het rechterpaneel of de editor, kopieert de broncode voor MuseScore (via de ABC-import), EasyABC of abcjs.
- **SVG**, in de editor, kopieert de tekening als de tekst van een SVG-bestand.
- Bij export naar **PowerPoint (.pptx)** komt de partituur als afbeelding op zijn dia.
