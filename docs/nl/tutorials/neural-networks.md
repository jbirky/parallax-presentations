---
source: 96ed4067c7ad
---

# Neurale netwerken

Schrijf een netwerk als tekst, één laag per regel. Parallax berekent de vorm van elke tensor en de parameters van elke laag, signaleert een verbinding die niet past, en tekent het netwerk als blokken, 3D-tensoren, neuronen of een overzichtstabel. Klik op een laag om in te zoomen: op de tensoren, dan op de kanalen en eenheden van een tensor, dan op hoe één eenheid wordt berekend, met de gewogen som en de activatiefunctie.

## Een netwerk maken

1. Open **Diagrammen** in de werkbalk en klik op **Neuraal netwerk**.
2. De editor opent met LeNet-5. Pas het aan, of kies een ander netwerk via **Beginnen met…**: een volledig verbonden netwerk voor MNIST, ResNet-18, een U-Net, de Transformer, een Vision Transformer (ViT-B/16) of een LSTM-classifier.
3. Klik op **Invoegen**.

Wil je het later aanpassen, dubbelklik dan op het diagram, of selecteer het en klik op **Neuraal netwerk bewerken…** in het rechterpaneel.

## De specificatie schrijven

De specificatie staat links in de editor: één laag per regel, of meerdere gescheiden door komma's. De tensor stroomt van elke laag naar de volgende. Vormen laten de batchdimensie weg en zetten de kanalen voorop, zoals PyTorch dat doet.

| Schrijf | Voor |
|---|---|
| `784 -> 128 relu -> 10` | Een volledig verbonden netwerk op één regel: een invoer, dan lineaire lagen, elk met wat erop volgt |
| `input 3x224x224` | Een afbeelding. `input 784` is een vector, `input 64 tokens` token-id's, `input 50x300` een reeks van 50 vectoren van 300 |
| `conv 64 k3 s2 p1` | 64 filters, 3×3, stride 2, padding 1. Ook `same`, `d2` (dilatatie), `g32` (groepen), `nobias` |
| `bn @main` | Geeft de tensor die deze laag maakt een naam. Een regel met alleen `@r` geeft de tensor tot dan toe een naam |
| `add @x`, `concat @e1` | Een residuele verbinding, of de skip van een U-Net, die de tensor tot dan toe samenvoegt met een benoemde tensor. `addnorm @r` is de Add & Norm van een transformer |
| `from @x` | Begint een tak vanaf een benoemde tensor, getekend naast het hoofdpad: een projectie-shortcut, of één pad van een Inception-module |
| `block "Encoder" x6 collapsed` … `end` | Een blok, omkaderd met 6× ernaast en zes keer meegeteld; `collapsed` tekent het als één vak totdat het wordt geopend. Een herhaald blok moet dezelfde vorm teruggeven als het binnenkrijgt |
| `column "Decoder"` | Een tweede stapel naast de eerste, met een eigen invoer; `crossattn 8 @enc` leest de eerste |
| `turn` | Stuurt het netwerk terug in de richting waaruit het kwam, met de lagen op één lijn met de tensoren die ze binnenkrijgen: de U van een U-Net |
| `"Label"` | Wat er in het vak van een laag staat, in plaats van de gegenereerde naam |
| `# …` | Commentaar |

De lagen zijn `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` en `gru`, met de gebruikelijke aliassen (`dense`, `fc`, `conv2d`, `mha`).

Onder de specificatie telt de editor de parameters van het netwerk: de trainbare, zoals PyTorch ze telt. Een probleem, zoals een skip tussen tensoren die niet overeenkomen, wordt vermeld met de regel en de oplossing; klik erop om die regel te selecteren.

## Vier weergaven

Kies onder het canvas hoe het netwerk wordt getekend:

- **Blokken**: een vak per laag, gekleurd naar soort, met vormen op de pijlen. Het loopt omlaag, omhoog (zoals in het Transformer-artikel) of naar rechts; een lange keten die naar rechts loopt, wordt over meerdere regels verdeeld om de dia te vullen. Skips lopen langs de zijkant omlaag naar een ⊕, takken staan in banen naast het hoofdpad, en blokken zijn omkaderd. **Normalisaties en activaties samenvouwen** zet BatchNorm, ReLU en Dropout als tweede regel bij de laag ervoor, zoals in de meeste figuren in artikelen.
- **Tensoren**: de uitvoer van elke laag als 3D-blok, op schaal van kanalen, hoogte en breedte, in de stijl van de figuur van AlexNet.
- **Neuronen**: een cirkel per eenheid met elke verbinding, voor kleine volledig verbonden netwerken.
- **Tabel**: de uitvoervorm en de parameters van elke laag, met het totaal.

Klik op een ingeklapt blok om het te openen, en op de naam van een open blok om het te sluiten. Blokken blijven op de dia open of dicht zoals je ze achterlaat.

## Inzoomen

Klik op een laag om in te zoomen. Het nieuwe niveau groeit uit wat je hebt aangeklikt, en via het pad erboven ga je weer terug; Esc zoomt één niveau uit.

| Niveau | Wat het toont | Klik om te gaan naar |
|---|---|---|
| Laag | Wat erin gaat, elke bewerking als een gelabelde pijl, wat elke stap maakt, en daaronder wat er geleerd wordt: de filters en bias van een convolutie, de γ en β van een samengevouwen BatchNorm, W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> van attention en de attentiegewichten. De kaart geeft de formule van elke bewerking | Elke tensor |
| Tensor | Een vector als zijn eenheden, een afbeelding als een raster van zijn kanalen, een reeks of een gewichtsmatrix als heatmap | Een kanaal of een eenheid |
| Kanaal | Eén feature map, elke eenheid een cel | Een eenheid |
| Eenheid | De invoer, elk gewicht als een lijn waarvan de dikte de grootte aangeeft en de kleur het teken, naar Σ met de bias; dan elke samengevouwen stap; de activatiefunctie als grafiek met z en f(z) van deze eenheid gemarkeerd; de uitvoer. Bij een convolutie toont de eenheid waar ze naar kijkt in de invoer, bij max pooling welke invoer won, bij softmax haar aandeel ten opzichte van de andere klassen | Een invoer: de eenheid die hem maakte, één laag terug |

Door steeds terug te klikken door de invoer van een eenheid volg je een waarde achterwaarts door het netwerk, eenheid voor eenheid: een forward pass met de hand.

De waarden zijn illustratief, en ook zo gelabeld. Gewichten zijn willekeurige getallen met een vaste seed, convolutiefilters hebben gemiddeld nul zodat feature maps op randen reageren, en een laag wordt exact berekend uit de laag eronder waar dat snel kan, zodat de niveaus met elkaar overeenkomen. In LeNet-5 is elk getal, van de invoer tot de klassekansen, een echte forward pass door een willekeurig netwerk.

Het tabblad **Kaart** rechts beschrijft waar je naar wijst, of het niveau waarop je bent.

## Op de dia

Op het tabblad **Instellingen**:

- **Titel**: de naam van het netwerk, op de kaart en aan het begin van het pad.
- **Kleuren**, voor een donkere of een lichte dia.
- **Op de dia**: de dia toont het hele netwerk, of je zoomt ergens in en klikt op **Dit niveau op de dia tonen** om daar te blijven.
- **Tijdens presenteren**: met **Klikken zoomt in** werkt de gepresenteerde dia net als het canvas van de editor: wijs een laag aan voor de kaart, klik om in te zoomen, klik op het pad om weer uit te zoomen. **Alleen kaarten** houdt het stil.

## Stap voor stap opbouwen

Voeg op het tabblad **Stappen** stappen toe in de volgorde waarin ze komen:

- **Laag voor laag opbouwen**: één diastap per laag.
- **Forward pass** en **Backward pass**: elk licht de lagen op volgorde op, één diastap per laag; de backward pass loopt in een andere kleur terug vanaf de uitvoer.
- Een blok **openen** of **sluiten**.
- **Hier inzoomen als stap**: zoom ergens in op het canvas, voeg de stap dan toe, en de dia zoomt bij die stap daarheen. **Uitzoomen naar het netwerk** gaat weer terug.

Een stap waarvan het blok of de plek na een bewerking niet meer bestaat, wordt gemarkeerd. Klik op **Opbouw bekijken** om erdoorheen te stappen zoals de gepresenteerde dia dat doet (→ en ←). **Eerste stap bij diastap**, in het rechterpaneel, plaatst de stappen tussen de andere animaties van de dia. In een pdf krijgt elke stap een eigen pagina, en PowerPoint krijgt het diagram zoals het in rust staat.

## PyTorch

Het tabblad **PyTorch** schrijft een `nn.Module` voor de specificatie: herhaalde blokken worden eigen klassen in een `ModuleList`, benoemde tensoren worden variabelen, en de encoderuitvoer voor een decoder komt binnen als argument. **Code kopiëren** zet de code op het klembord.
