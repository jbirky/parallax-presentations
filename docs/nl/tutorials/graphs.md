---
source: 37e038de3b53
---

# Grafieken

Teken functies, krommen, punten en gearceerde gebieden op een dia, ingetypt zoals je dat in Desmos zou doen. Schuifregelaars veranderen de grafiek direct, en tijdens het presenteren kunnen jij en je publiek de grafiek verschuiven, erop inzoomen en waarden van een kromme aflezen.

## Een grafiek maken

1. Open **Grafieken** in de werkbalk en klik op **2D-grafiek**.
2. Typ uitdrukkingen in de lijst links, één per regel. Het voorbeeld rechts toont de grafiek zoals de dia hem zal tonen.
3. Klik op **Invoegen**.

Om hem later te wijzigen, dubbelklik je op de grafiek, of selecteer je hem en klik je op **Grafiek bewerken…** in het rechterpaneel.

In de lijst met uitdrukkingen voegt **Enter** een regel toe, verwijdert **Backspace** op een lege regel die regel, en ga je met de pijltoetsen van regel naar regel. **Voorbeeld toevoegen…** onderaan voegt van elke soort uitdrukking er één in.

## Wat je kunt typen

| Soort | Voorbeeld |
| --- | --- |
| Functie | `y = x^2 - 2`, of gewoon `x^2 - 2` |
| Liggende functie | `x = sin y` |
| Vergelijking | `x^2 + y^2 = 9` |
| Gearceerd gebied | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Parameterkromme | `(3cos t, 2sin t)` |
| Poolkromme | `r = 2 + 2cos θ` |
| Punt | `(2, 3)` |
| Stuksgewijs | `y = {x < 0: -x, x^2}` |
| Beperkt domein | `y = √x {0 < x < 4}` |
| Je eigen functie | `f(x) = e^(-x^2)`, daarna `y = f(x - 1)` |
| Schuifregelaar | `a = 2` |
| Vectorveld | `F(x, y) = (-y, x)` |
| Stelsel vergelijkingen | `x' = y` en `y' = -sin x` |
| Richtingsveld | `dy/dx = x - y` |
| Oppervlak (in 3D) | `z = sin x cos y` |
| Waarde in de ruimte, als kleur (in 3D) | `w = x y z` |

Vectorvelden, stelsels en richtingsvelden hebben hieronder een eigen sectie, net als 3D-grafieken.

Vermenigvuldigen kan zonder teken: `2x`, `3(x + 1)`, `ab`. Functies werken met of zonder haakjes: `sin 2x`, `sin^2 x`, `sin^-1 x`. Je kunt `π` of `pi`, `θ` of `theta`, `e`, `√` of `sqrt` gebruiken, `|x|` voor absolute waarde, en subscripts zoals `a_1`.

Functies: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (grondtal 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Voor kansrekening en statistiek:

| Functie | Wat het is |
| --- | --- |
| `erf(x)`, `erfc(x)` | De errorfunctie, en 1 − erf(x), nauwkeurig tot ver in de staart |
| `normcdf(x)`, `normcdf(x, μ, σ)` | De cumulatieve kans van de normale verdeling; μ = 0 en σ = 1 als je ze weglaat |
| `normpdf(x)`, `normpdf(x, μ, σ)` | De normale dichtheid, op dezelfde manier |
| `gamma(x)`, `lgamma(x)` | Γ(x), exact bij gehele getallen (`gamma(5)` is 24), en log Γ(x), voor argumenten die te groot zijn voor Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | n boven k, exact bij gehele getallen; daartussen volgt het Γ, een vloeiende kromme erdoorheen |

Een bètadichtheid met schuifregelaars `a` en `b` is dus `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, een normale staart voorbij een schuifregelaar `z` is `0 <= y <= normpdf(x) {x >= z}`, en de binomiale kansen zijn `y = nCr(n, x) p^x (1-p)^(n-x)`, door de punten bij gehele getallen.

`beta(…)` en `gamma(…)` zijn alleen de functies als ze voluit geschreven zijn en gevolgd worden door haakjes. De Griekse letters `β` en `γ`, en `beta` of `gamma` zonder haakjes erachter, zijn nog steeds schuifregelaars.

::: tip
Een macht geldt alleen voor wat direct na `^` komt, dus `e^2x` is e² · x. Gebruik voor een langere exponent haakjes of accolades: `e^(2x)` of `e^{2x}`.
:::

## Schuifregelaars

Elke letter die niet `x`, `y`, `t`, `θ` of `r` is, is een schuifregelaar, net als Griekse letters zoals `α`, `λ` en `μ`. Gebruik je er een die nog niet bestaat, dan biedt de regel **schuifregelaar toevoegen** aan. Een schuifregelaarregel zoals `a = 2` toont zijn bereik eronder. Onder de opties (het schuifregelaarpictogram) stel je de stapgrootte en snelheid in, en kun je hem **afspelen als de dia opent**.

De schuifregelaars staan op de dia, linksonder, waar de knop ▶ ze afspeelt. Verberg een schuifregelaar (het oog) om hem van de dia te houden. Zet **Schuifregelaars op de dia** uit om ze allemaal te verbergen.

Een punt dat uit schuifregelaars bestaat, zoals `(p, q)`, kun je tijdens het presenteren verslepen, en de schuifregelaars bewegen mee.

## Stap voor stap

Onder de opties van een regel stelt **Verschijnt** de stap in waarop de regel wordt toegevoegd, en **Verdwijnt** de stap waarop hij weggaat. De grafiek bouwt zich dan op terwijl je verder gaat, stap voor stap, samen met de andere animaties van de dia: eerst de ruwe data, dan een fit eroverheen, dan verdwijnt de ruwe data. In de editor is elke regel zichtbaar, ongeacht de stappen.

## Vectorvelden en faseportretten

Een grafiek kan vectorvelden, stelsels differentiaalvergelijkingen en richtingsvelden tekenen, met de paden die ze volgen.

| Soort | Voorbeeld |
| --- | --- |
| Vectorveld | `F(x, y) = (-y, x)`, of gewoon `(-y, x)` als zowel x als y erin voorkomen |
| Gradiënt | `f(x, y) = x^2 - y^2`, daarna `∇f` (of `grad f`) |
| Stelsel | `x' = y` op de ene regel en `y' = -sin x - c y` op een andere; of `dx/dt = …`; of `(x', y') = (y, -sin x)` op één regel |
| Stelsel in poolcoördinaten | `r' = μr - r^3` en `θ' = 1` |
| Richtingsveld | `dy/dx = x - y`, of `y' = x - y` zonder `x'`-regel |
| Oplossing van een richtingsveld | `y(0) = 1`, door (0, 1) |
| Pad langs een veld of stelsel | `(x, y)(0) = (1, 0)`, vanaf (1, 0) |

Een pad volgt het veld of stelsel erboven in de lijst, of het eerste eronder als er erboven geen is. Het beginpunt kan uit schuifregelaars bestaan, zoals `(x, y)(0) = (p, q)`; dan kun je het verslepen, net als een punt van schuifregelaars. Een veld kun je beperken zoals een kromme: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` is het veld buiten de eenheidscirkel.

De eigen schuifregelaars van een veld werken zoals elders, dus als je er een versleept, zie je hoe het hele beeld verandert, zoals een bifurcatie wanneer `μ` door 0 gaat.

### Een veld tekenen

In de opties van een veld (het schuifregelaarpictogram):

- **Tekenen als**: **Stroomlijnen** (gelijkmatig verdeelde lijnen langs de stroming, met pijlpunten), **Pijlen** (op een raster), **Hellingsstreepjes** (voor richtingsvelden), **Bewegende deeltjes** langs de stroming tijdens het presenteren, of **Niets**, om alleen te tonen wat erbij hoort. **Dichtheid** bepaalt hoe dicht ze bij elkaar staan.
- **Kleur**: de kleur van de regel, of **vager waar zwakker**. Pijlen kunnen allemaal even lang zijn, of langer waar het veld sterker is.
- **Inkleuren**, voor een vectorveld: de sterkte, divergentie of rotatie erachter, oranje waar positief en blauw waar negatief.

Een stelsel tekent standaard stroomlijnen, een vectorveld pijlen en een richtingsveld hellingsstreepjes.

### Evenwichtspunten, separatrices en nullclines

Voor een stelsel, of de nulpunten van een vectorveld, zoekt de grafiek de evenwichtspunten in beeld en classificeert ze elk aan de hand van de jacobiaan. Elke soort heeft een eigen vorm, zodat een portret ook in grijstinten leesbaar is: een gevulde schijf is stabiel (een knoop of een spiraal), een open ring instabiel, een half gevulde schijf binnen een ring een zadelpunt, een stip in een ring een centrum, en een open ruit een ontaard punt. Wijs er een aan om naast de vorm de soort af te lezen, de eigenwaarden, en het spoor en de determinant van de jacobiaan. Een centrum wordt gevonden via de linearisatie, die het niet kan onderscheiden van een heel langzame spiraal.

Verder in de opties:

- **Separatrices van zadelpunten**: de krommen naar elk zadelpunt toe en ervan weg, dikker getekend: de stabiele, die binnenkomen, doorgetrokken, en de instabiele, die vertrekken, gestreept. Een kromme die beide is, de uitweg van het ene zadelpunt en de ingang van een ander, is een doorgetrokken lijn onder een streep.
- **Nullclines**: gestreepte lijnen waar x′ = 0 en waar y′ = 0, met een legenda.
- **Spoor-determinantvlak**: een kleine grafiek rechtsboven die laat zien waar elk evenwichtspunt ligt tussen zadelpunten, knopen, spiralen en centra, elk in zijn eigen vorm. Hij beweegt mee met de schuifregelaars.

Elk hiervan kan op een eigen stap verschijnen, zodat een portret zich tijdens het presenteren kan opbouwen: het veld, dan de evenwichtspunten, dan de separatrices.

De vormen en separatrices hebben de inktkleur van de grafiek en de kleur van de regel. Een thema kan ze in plaats daarvan kleuren naar stabiliteit geven: Separatrix tekent wat aantrekt in blauw en wat afstoot in vermiljoen, zodat een zadelpunt half blauw is binnen een vermiljoenen ring.

### Paden tijdens het presenteren

Klik ergens op de grafiek om een pad door dat punt te starten, in beide richtingen in de tijd (voor een richtingsveld de oplossing erdoor). **Paden wissen**, rechtsboven, verwijdert ze, en ze zijn weg als de dia opnieuw wordt getoond. Slepen verschuift nog steeds het beeld. Zet dit uit met **Een klik start er een pad door** in de opties van het veld.

Een padregel kan vooruit, achteruit of beide kanten op lopen, en een stip kan er in het eigen tempo van het stelsel langs bewegen. Paden stoppen waar ze tot rust komen, het beeld verlaten of terugkomen waar ze begonnen.

In een PDF worden deeltjes getekend als stilstaande stroomlijnen, staan stippen stil en worden aangeklikte paden weggelaten.

## 3D-grafieken

Zet een grafiek bovenaan in de editor op **3D**, of kies **3D-grafiek** onder **Grafieken** in de werkbalk. Dezelfde lijst met uitdrukkingen tekent dan oppervlakken, krommen en punten in een kubus, die je tijdens het presenteren kunt draaien.

| Soort | Voorbeeld |
| --- | --- |
| Oppervlak | `z = sin x cos y`, of gewoon `sin x cos y` |
| Oppervlak langs een andere as | `x = y z`, `y = x^2 + z` |
| Cilindercoördinaten | `z = 8 - r^2/4`, met r en θ |
| Beperkt oppervlak | `z = 8 - r^2/4 {r < 6}` |
| Impliciet oppervlak | `x^2 + y^2 + z^2 = 36`, `r = 4` (een cilinder) |
| Parameteroppervlak | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, over u en v |
| Kromme | `(5cos t, 5sin t, t/2)`, over t |
| Punt | `(2, 3, 4)` |
| Je eigen functie | `f(x, y) = x y / 10`, getekend als z = f(x, y) |

In 3D zijn `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` en `w` variabelen, dus die kunnen geen schuifregelaar zijn; elke andere letter wel. De bereiken van u en v van een parameteroppervlak staan onder de regel (eerst 0 tot 2π en 0 tot π), net als het t-bereik van een kromme. Een oppervlak eindigt waar de beperking eindigt, precies langs de rand.

Gearceerde gebieden, en de vectorvelden en stelsels hierboven, zijn alleen 2D.

In de opties van een oppervlak:

- **Kleur**: de kleur van de regel, naar hoogte (de kleurenschaal viridis, van de onderkant van de kubus tot de bovenkant), of via een functie (zie hieronder).
- **Rasterlijnen**: het raster op een oppervlak, om de zoveel eenheden (of om de 16e van u en v).
- **Hoogtelijnen**: waar z een rond getal is.
- **Detail**: Fijn tekent het op een fijner raster.

### Een vierde dimensie, als kleur

Een waarde in elk punt van de ruimte, zoals een temperatuur of een dichtheid, bestaat uit drie dimensies van plaats en één van kleur.

| Soort | Voorbeeld |
| --- | --- |
| Waarde in de ruimte | `w = sin x + sin y + sin z` |
| Als functie | `f(x, y, z) = x^2 + y^2 - z^2` |
| Beperkt | `w = x y z {x^2 + y^2 + z^2 < 64}` |

In de opties, **Tekenen als**:

- **Doorsneden**: vlakken bij x, y en z, gekleurd naar de waarde en onbelicht zodat de kleuren kloppen. Elk begint in het midden van de kubus. Typ een getal om er een te verplaatsen, of de naam van een schuifregelaar (zoals `c`) om hem met de schuifregelaar mee te laten bewegen; afgespeeld tijdens het presenteren veegt de doorsnede erdoorheen. **Hoogtelijnen** voegt lijnen toe waar de waarde een rond getal is.
- **Niveauoppervlakken**: doorzichtige oppervlakken waar de waarde constant is, gelijkmatig verdeeld binnen het kleurbereik, zodat `x^2 + y^2 - z^2` zijn kegel toont tussen de twee soorten hyperboloïde. Kies hoeveel en hoe doorzichtig.
- **Punten**: een raster van stippen, elk gekleurd naar de waarde daar. Met **Grootte naar waarde** worden stippen groter naar de bovenkant van het bereik (of, bij blauw naar oranje, naar beide uiteinden), zodat opvalt waar de waarde groot is.

Ook elk oppervlak of elke kromme kun je via een functie kleuren: kies in de opties **Kleur: Via een functie…** en typ hem, zoals `x y z` op een bol, of `t` langs een kromme. De functie van een oppervlak kan x, y en z gebruiken (en r en θ); die van een parameteroppervlak ook u en v; die van een kromme t. Hij kan je eigen functie aanroepen, zoals `f(x, y, z)`; verberg het oog op de regel van f om ermee te kleuren zonder hem ook te tekenen.

Kleuren komen uit een van twee schalen:

- **Viridis**, donkerpaars tot geel, voor waarden die alleen stijgen.
- **Blauw naar oranje**, grijs bij 0, voor waarden die zowel negatief als positief zijn.

**Auto** kiest blauw naar oranje als de waarden beide tekens hebben, en anders viridis. Het bereik loopt van de kleinste tot de grootste waarde, naar buiten afgerond; stel een van beide uiteinden in om het vast te zetten. Een kleurbalk rechts geeft elke regel die in kleur wordt getoond een label; zet hem uit met **Kleurbalken**.

### Het beeld

Stel onder het voorbeeld de x-, y- en z-bereiken van de kubus in. Sleep het voorbeeld om het te draaien, en scrol om te zoomen: zoomen schaalt de bereiken van de kubus, zodat meer of minder van een oppervlak zichtbaar is. Hoe het voorbeeld gedraaid staat, is hoe de dia begint, en **Herstellen** gaat terug naar −10 tot 10 op elke as. De kubus wordt altijd als kubus getekend, zodat een oppervlak hem vult, wat de eenheden ook zijn.

Sleep tijdens het presenteren om te draaien, scrol of knijp om te zoomen, en dubbelklik om in te zoomen; ⟲ gaat terug naar het beginbeeld. **Draaien tijdens presenteren** draait hem langzaam tot iemand eraan sleept. **Draaien en zoomen vergrendelen** houdt hem zoals hij is.

3D-grafieken worden getekend met WebGL 2, dat huidige browsers hebben. In een PDF worden ze stilstaand in het beginbeeld getekend.

## Data plotten

Een grafiek kan de rijen van een dataset naast de krommen plotten. Koppel de dataset eerst aan de presentatie (**Hulpmiddelen › Datasets…**; zie [Live datasets](./live-datasets.md)) en klik dan op **+ Data** onder de lijst met uitdrukkingen. De nieuwe regel plot de eerste twee getalkolommen van de dataset; kies in de rij de dataset en de kolommen voor **x** en **y**. In een nieuwe grafiek neemt hij de plaats van het voorbeeld in, en het beeld past zich aan de rijen aan zodra ze binnen zijn.

| Keuze | Wat het doet |
| --- | --- |
| **Punten**, **Lijn** of **Staven** | Hoe elke rij wordt getekend. Een lijn verbindt de rijen in hun volgorde. Staven staan op 0, van x tot **Staven eindigen bij** (de `_to`-kolom van een histogramstap) of tot halverwege hun buren. |
| **Kleur volgens** | Een kolom met categorieën krijgt per categorie een kleur (de acht meest voorkomende; de rest is grijs), met een legenda; een kolom met getallen krijgt een kleurenschaal. |
| **Grootte volgens** | Grotere waarden, grotere punten, naar oppervlakte. |
| **Label** | De kolom die wordt getoond, met de waarden van de rij, als je hem aanwijst. |
| **x-fouten**, **y-fouten** | Foutbalken, ± de waarde van de kolom. |
| **Puntgrootte**, **Dekking**, **Verschijnt** | Zoals bij elke regel. |

Onder elke dataregel vermeldt de grafiek hoeveel rijen hij heeft, of waarom hij er geen heeft. Hij plot tot 200.000 rijen van een dataset. Het zijn de rijen van de presentatie: een versie die de presentatie vastzet, met de stappen van de dataset toegepast. De **Stappen** van een dataset zijn de plek om rijen te filteren of in klassen te verdelen voor een histogram.

Gebruik voor een exoplanetenplot de dataset uit [Live datasets](./live-datasets.md): `pl_orbper` horizontaal, `pl_bmasse` verticaal, beide schalen **Log**, gekleurd volgens `discoverymethod` en met labels volgens `pl_name`. Voeg dan een kromme zoals `y = 0.5 x^(2/3)` over de punten toe.

Grafieken tonen hun data overal waar de presentatie naartoe gaat: de editor, Presenteren, deellinks, livesessies, geëxporteerde HTML-bestanden en PDF's, en presentaties die op GitHub of Zenodo zijn gepubliceerd. De presentatie bevat de kolommen die haar grafieken plotten, zodat ze offline werkt en nooit op een bron hoeft te wachten (zie [Live datasets](./live-datasets.md#data-in-presented-decks)).

## Een matplotlib-figuur importeren

Een figuur die je vanuit matplotlib hebt opgeslagen, kan op een dia komen met lagen die stap voor stap verschijnen en verdwijnen: **Invoegen › Grafieken › Plot uit SVG/PDF…** (of **Bestand › Importeren › Plot uit een PDF- of SVG-figuur…**). Of sleep de PDF of SVG op de dia: hij komt er in zijn geheel op, als één afbeelding, en **Figuurlagen bewerken…** in het rechtermuisknopmenu knipt hem in lagen, gestapeld waar hij staat. (Een SVG die geen matplotlib-figuur is, komt erop als afbeelding, en een PDF die er geen is, biedt zijn pagina's aan.) Parallax leest de figuur in je browser en toont ernaast wat het heeft gevonden: de assen, met hun schalen (lineair of log), bereiken en labels, en elke laag, genoemd naar de legenda. Elke laag kun je hernoemen, weglaten, en de stap geven waarop hij verschijnt en de stap waarop hij verdwijnt; **Eén per stap** brengt ze binnen in de volgorde van de legenda. Kies dan wat je ervan maakt:

- **De figuur laten zoals hij is**: de figuur blijft precies zoals matplotlib hem tekende. Hij wordt, in de volgorde waarin matplotlib hem tekende, geknipt in afbeeldingen die in één groep gestapeld zijn: een SVG in SVG-afbeeldingen, een PDF in PNG-afbeeldingen. Elke laag is verborgen tot zijn stap, en weer vanaf de stap waarop hij verdwijnt, met een gewone toestand en toestandsstappen. Waar matplotlib de ene laag deels over een andere tekende (bijvoorbeeld een lijn tussen de foutbalken en de markeringen van een reeks) of de legenda over de data, houden de afbeeldingen van die laag hun plaats in de stapel, zodat de dia met alle lagen zichtbaar overeenkomt met de figuur. Het legenda-item van elke laag verschijnt en verdwijnt mee, en het kader van de legenda is zichtbaar vanaf de stap waarop het eerste item verschijnt tot het laatste verdwijnt. Een weggelaten laag wordt uit de figuur gehaald, inclusief legenda-item (het kader houdt zijn grootte). **Transparante achtergrond** laat het wit achter de figuur en achter de assen weg, zoals `savefig(transparent=True)` doet, en ook binnen het legendakader, zodat de dia erdoorheen zichtbaar is (het kader houdt zijn omtrek). **Assen en tekst: Donker** maakt de figuur geschikt voor een donkere dia: zwarte tekst, assen en maatstreepjes worden wit, en elk ander grijs keert ook om (een witte achtergrond wordt zwart, de lichtgrijze omtrek van de legenda donkergrijs), terwijl de lagen hun kleuren houden. Klik op de kleur van een laag om hem in een andere kleur te tekenen: de lijn of markeringen, foutbalken en het legenda-item veranderen, het label niet, en ↺ zet de eigen kleur terug. (Alleen de hoofdkleur van de laag verandert: randen of foutbalken die matplotlib in een eigen kleur tekende, houden die.) Een legenda-item voor de hele figuur krijgt de nieuwe kleur zodra elke laag die het noemt die heeft. Onder **Titels en labels** wijzig je de woorden van de titel van een paneel, de aslabels of de titel van de figuur (`fig.suptitle`): ze worden opnieuw getekend zoals matplotlib tekst tekent, in de eigen DejaVu-lettertypen, op dezelfde grootte en onder dezelfde hoek, en gecentreerd (of aan één kant uitgelijnd) waar de oude woorden stonden. Wiskunde in een label (`$…$`) wordt na wijziging als gewone tekst getekend, dus typ symbolen zoals μ direct. Het voorbeeld toont de figuur zoals hij eruit zal zien. Het bestand wordt met de afbeeldingen opgeslagen: om de lagen te hernoemen, hun stappen of kleuren te wijzigen, er een terug te zetten, de titels en labels te wijzigen, of de achtergrond of de dia waarvoor hij bedoeld is te veranderen, klik je met de rechtermuisknop op de figuur en kies je **Figuurlagen bewerken…**.
- **Een grafiek van de data maken** (een PDF of een SVG): de data van de lagen gaat naar een dataset ("*figuur*-data") die aan de presentatie is gekoppeld, geplot door een Parallax-grafiek in de kleuren van de figuur (of de kleuren die je koos), die je kunt aanwijzen, opnieuw opmaken en wijzigen zoals elke grafiek. Markeringen, staven en foutbalken komen exact over; lijnen komen door de punten waarmee het bestand ze tekent (matplotlib laat punten weg die het beeld niet veranderen; sla op met `plt.rcParams['path.simplify'] = False` om ze allemaal te behouden).

Om een figuur die je laat zoals hij is te annoteren, gebruik je **Annotaties** in dezelfde editor: **+ Pijl** en klik op een punt voor tekst met een pijl ernaartoe, **+ Ring** om een punt te omcirkelen, of **+ Kader** en sleep over een stuk van de data. Een klik springt naar het dichtstbijzijnde datapunt, en de tekst van een pijl begint als de waarde ervan. Typ de tekst, kies de stappen waarop hij verschijnt en verdwijnt (om te beginnen na de lagen), en sleep hem over de figuur om hem te verplaatsen. Elke annotatie is vastgezet op haar plek in de data, in haar paneel, ook bij log-assen. Op de dia is het gewone tekst, pijlen en vormen in de groep van de figuur, dus je kunt ze opmaken zoals al het andere; als je de editor opnieuw opent, behoudt hij die opmaak en de plek waar de tekst naartoe is verplaatst, en tekent hij een pijl opnieuw zodat die vanaf de tekst wijst.

Een figuur met meerdere panelen (`plt.subplots`, een inzet) die je laat zoals hij is, toont elk paneel met zijn lagen eronder. Een paneel verschijnt en verdwijnt als geheel (de assen, labels en titel), en zijn lagen zijn alleen zichtbaar zolang het paneel dat is; **Eén per stap** brengt het eerste paneel binnen met de dia, dan zijn lagen, dan het volgende paneel en zijn lagen. Panelen worden genoemd naar hun titel, of naar waar ze staan (linksboven, inzet). Lagen worden genoemd naar de legenda van hun paneel, of anders naar een legenda voor de hele figuur (`fig.legend`), waarvan de items ook verschijnen en verdwijnen: elk vanaf de stap waarop de eerste laag die het noemt verschijnt (in welk paneel ook) tot de laatste verdwijnt, het kader zolang er een item zichtbaar is. De eigen titel van de figuur blijft zoals hij getekend is.

Een grafiek van de data bestaat uit één stel assen, met genummerde maatstreepjes. Kies bij een figuur met meerdere panelen welk paneel onder **Grafiek maken van**: elk paneel waarvan de getallen te lezen zijn (gedeelde assen laten sommige panelen zonder), te beginnen met het grootste; de dataset wordt genoemd naar de figuur en het paneel. Een PNG of JPEG heeft geen data om te lezen. Gevulde vlakken zoals `fill_between`, en afbeeldingen zoals die van `imshow`, worden weggelaten, en het dialoogvenster meldt dat.

## Opmaak

- **Kleur**: klik op de stip naast een regel.
- **Lijn**: doorgetrokken, gestreept of gestippeld, en de dikte (in de opties van de regel). Een strikte ongelijkheid (`<`, `>`) heeft altijd een gestreepte rand.
- **Vulling** (voor een gearceerd gebied, in de opties): effen, of gearceerd, schuine lijnen in de kleur van de regel over een lichtere tint. Een gearceerde staart of een gearceerd gebied blijft te onderscheiden van een effen exemplaar als de dia in grijstinten wordt afgedrukt.
- **Punten**: een label, of hun coördinaten.
- **Kleuren voor een lichte of donkere dia**: past het raster, de assen en de getallen aan de dia aan.
- **Achtergrond**: standaard doorzichtig, zodat de dia achter de grafiek zichtbaar is.

## Het beeld

Stel het bereik van **x** in onder het voorbeeld, of sleep het voorbeeld om te verschuiven en scrol om te zoomen. Wat het voorbeeld toont, is waarmee de dia begint. Met **Gelijke schalen** is één eenheid op beide assen even lang en volgt de hoogte de breedte. **Herstellen** gaat terug naar −10 ≤ x ≤ 10. **Passend maken op data** toont elke rij van de dataregels van de grafiek.

Onder **Schalen** kan elke as **Lineair** of **Log** zijn. Een log-as verdeelt machten van tien gelijkmatig, dus toont hij alleen positieve waarden, en vallen de getallen op 1, 10, 100 enzovoort (met 2 tot 9 ertussen als je inzoomt). Krommen volgen de schaal: `y = x^2` is een rechte lijn op twee log-assen.

Je kunt ook het raster, de assen, de getallen en de schuifregelaars aan- of uitzetten, en de assen van een label voorzien.

## Presenteren

- Sleep om te verschuiven, scrol of knijp om te zoomen, en dubbelklik om in te zoomen.
- Beweeg over een kromme om de waarde af te lezen, of over een datapunt om de rij af te lezen.
- De knop ⟲ gaat terug naar het beginbeeld.

Zet **Verschuiven en zoomen vergrendelen** aan om het beeld vast te houden. Schuifregelaars en versleepbare punten werken dan nog steeds.

In een PDF worden grafieken voltooid getekend: elke stap zichtbaar, schuifregelaars op hun opgeslagen waarden.
