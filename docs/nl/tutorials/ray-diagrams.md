---
source: 3e9a3b7ec28d
---

# Stralendiagrammen

Zet lenzen, spiegels, prisma's en glas op een optische as, richt er een voorwerp, een bundel of een laser op, en elke straal wordt gevolgd: door ideale lenzen en spiegels zoals in de leerboeken, of door echt glas met de wet van Snellius, totale interne reflectie en dispersie. Het diagram vindt het beeld, werkt de lens- of spiegelformule uit met jouw getallen en kan zichzelf straal voor straal opbouwen terwijl je presenteert.

## Een diagram maken

1. Open **Diagrammen** in de werkbalk en klik op **Stralendiagram**.
2. De editor opent met een camera: een voorwerp voorbij 2F, een positieve lens en de drie standaardstralen. Pas het aan, of kies een ander diagram bij **Beginnen met…**: een vergrootglas, een negatieve lens, holle en bolle spiegels, de wet van Snellius en totale interne reflectie, een prisma dat wit licht splitst, een Kepler-telescoop, sferische aberratie, een Cassegrain-telescoop of schijnbare diepte in water.
3. Klik op **Invoegen**.

Wil je het later aanpassen, dubbelklik dan op het diagram of selecteer het en klik op **Stralendiagram bewerken…** in het rechterpaneel.

## Onderdelen en licht

Klik links op een onderdeel of een soort licht om het toe te voegen waar je het waarschijnlijk wilt hebben: een lens 15 cm na de laatste, een voorwerp 25 cm vóór de eerste.

| Onderdeel | Wat het doet |
|---|---|
| Positieve en negatieve lens | Een ideale dunne lens, met zijn brandpuntsafstand |
| Holle en bolle spiegel | Een sferische spiegel, ideaal of (**Exacte bol**) als een echte, eventueel met een gat in het midden |
| Vlakke spiegel | Weerkaatst aan de gearceerde kant, onder elke hoek |
| Glasblok, prisma, halve cirkel | Breken exact, met totale interne reflectie |
| Glazen lens | Twee bolle oppervlakken en een dikte; het paneel geeft de brandpuntsafstand volgens de lenzenmakersformule |
| Wateroppervlak | Een grensvlak met een materiaal erachter |
| Diafragma, scherm | Houden licht buiten de opening tegen, of al het licht |

De materialen zijn water, acryl, kroonglas, flintglas en diamant, of een willekeurige brekingsindex. Elke brekingsindex hangt af van de golflengte, en daardoor waaiert een prisma wit licht uit.

Licht komt van een **voorwerp** (een pijl waarvan de punt de standaardstralen uitzendt en zoveel andere als je wilt), een **puntbron**, een **evenwijdige bundel** (een ster, of zonlicht; dit kan wit licht zijn) of een **laser** (rood, groen of violet).

Lengtes zijn in centimeters, met de optische as langs y = 0.

## Dingen verplaatsen

- Sleep een onderdeel om het te verplaatsen. Lenzen, spiegels, diafragma's en schermen schuiven langs de as; houd Shift ingedrukt om ze ervan los te halen.
- Een geselecteerde lens of spiegel toont zijn brandpunt als een stip: sleep die om de brandpuntsafstand te wijzigen, en voorbij de lens of spiegel om te wisselen tussen positief en negatief. Het krommingsmiddelpunt van een spiegel werkt op dezelfde manier.
- Glas, vlakke spiegels en prisma's hebben een greep om ze te draaien, en een bundel of laser heeft een stip om hem te richten.
- Een voorwerp schuift langs de as, en met de punt verander je de hoogte.
- Alles klikt vast op 0,5 cm en 5°. Houd Alt ingedrukt om vrij te plaatsen, Shift om vrij te draaien.

Het tabblad **Wat het doet** in het rechterpaneel beschrijft wat het licht doet, en verandert terwijl je sleept:

- Bij een voorwerp: waar het beeld ligt (16,7 cm achter de lens · reëel · omgekeerd · ×0,667, kleiner), en de lens- of spiegelformule uitgewerkt met de getallen. Bij meerdere lenzen of spiegels een tabel met wat elk ervan doet en de totale vergroting.
- Bij een laser: de wet van Snellius met de getallen bij elk oppervlak, en totale interne reflectie als die optreedt.
- Bij een bundel: hoeveel een prisma rood en violet afbuigt, de hoekvergroting van een telescoop, of de spreiding van het brandpunt van een sferische spiegel.

Daaronder staan de instellingen van het geselecteerde onderdeel. Elke **standaardstraal** (evenwijdig aan de as, door het midden, door het brandpunt, en bij een spiegel door C of naar het hoofdpunt) kun je afzonderlijk aan- of uitzetten en een stap geven.

## Het diagram

Op het tabblad **Diagram**:

- **Kleuren**, voor een donkere of een lichte dia.
- **Tekenconventie**: reëel is positief (1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>), zoals in de meeste inleidende cursussen, of cartesisch (1/v − 1/u = 1/f). Alleen de manier waarop de uitleg de formule schrijft verandert.
- **Omgeving**: lucht of water.
- Wat stralen tonen: pijlen, stippellijnen terug naar virtuele beelden, standaardstralen die een lens buiten de rand raken (gestippeld getekend tot waar ze de lens raken), normalen en de hoeken θ₁ en θ₂ waar licht breekt, en zwakke reflecties aan glas.
- Het **beeld**: of het getekend wordt, het label en de stap.

## Stap voor stap opbouwen

Geef elke standaardstraal een stap, een bundel of laser een stap, en het beeld een stap. Tijdens het presenteren tekent elke straal zich vanaf de bron door elk oppervlak dat hij tegenkomt, daarna verschijnen geleidelijk de pijlen en stippellijnen, en daarna het beeld. Geef op het tabblad **Stappen** elke stap een bijschrift, met `$…$` voor formules (`A ray through $F$ leaves parallel.`), en kies **Eerdere stappen dimmen** om de al uitgelegde stralen te laten vervagen.

Klik op **Opbouw bekijken** om de stappen te doorlopen zoals de dia tijdens de presentatie (→ en ←). Met **Eerste stap bij diastap** in het rechterpaneel plaats je de stappen tussen de andere animaties van de dia. In een PDF krijgt elke stap een eigen pagina.

## Exporteren

- **TikZ**, op het TikZ-tabblad van de editor of via **TikZ kopiëren** in het rechterpaneel, is gewone TikZ in centimeters (met `arrows.meta` en `decorations.markings`), met elke straal als een pad dat je met de hand kunt aanpassen. **Beamer-stappen** zet elke stap in `\only<…>`.
- **SVG** kopieert de tekening als de tekst van een SVG-bestand.
- Export naar **PowerPoint (.pptx)** zet het diagram als afbeelding op de dia.

## Wat het weglaat

Stralendiagrammen zijn geometrische optica in twee dimensies: geen diffractie, interferentie of polarisatie. Ideale lenzen en spiegels vormen een perfect beeld, tenzij een spiegel exact is gemaakt of de lens een glazen lens is. Door glas is het beeld het paraxiale beeld, waar stralen dicht bij de as samenkomen, en dat staat ook in de uitleg.
