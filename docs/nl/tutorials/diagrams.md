---
source: c458b0c9a219
---

# Diagrameditor

Met de diagrameditor maak je stroomdiagrammen, systeemdiagrammen en andere schematische illustraties direct in Parallax, zonder externe tool.

## De diagrameditor openen

1. Open **Diagrammen** in de werkbalk (of **Invoegen › Diagrammen** in de menubalk).
2. Kies **Basisdiagram**.

In hetzelfde menu vind je de andere diagramtools:

- **TikZ-diagram**, voor diagrammen die je ook als TikZ-code wilt hebben
- **Feynmandiagram** (zie [Feynmandiagrammen](/tutorials/feynman-diagrams))
- **Schakelschema** (zie [Schakelschema's](/tutorials/circuit-diagrams))
- **Logisch schema** (zie [Logische schema's](/tutorials/logic-diagrams))
- **Vrijlichaamsdiagram** (zie [Vrijlichaamsdiagrammen](/tutorials/free-body-diagrams))
- **Venndiagram**, dat de gebieden arceert die een verzamelingsexpressie aanduidt (zie [Venndiagrammen](/tutorials/venn-diagrams))
- **Tijdsdiagram**, golfvormen en registervelden getekend door WaveDrom (zie [Tijdsdiagrammen](/tutorials/timing-diagrams))
- **Stralendiagram**, lenzen, spiegels, prisma's en glas, waarbij elke straal wordt gevolgd en het beeld wordt bepaald (zie [Stralendiagrammen](/tutorials/ray-diagrams))
- **Neuraal netwerk**, lagen die je als tekst schrijft en die worden getekend als blokken, tensoren, neuronen of een tabel, met elke vorm en parameter uitgerekend en klikken die inzoomen tot op één eenheid (zie [Neurale netwerken](/tutorials/neural-networks))
- **Staafdiagram**, **Lijndiagram**, **Watervaldiagram** en **Cirkeldiagram**, met waarden per categorie die je typt of uit een spreadsheet plakt (zie [Grafieken](/tutorials/charts))
- **Gantt-diagram**, taken op een tijdlijn met mijlpalen en afhankelijkheden, op basis van de gantt-syntaxis van Mermaid (zie [Gantt-diagrammen](/tutorials/gantt-charts))
- **Muzieknotatie**, notenbalken en noten in ABC-notatie, maat voor maat opgebouwd en afgespeeld (zie [Muzieknotatie](/tutorials/music-notation))
- **Meetkunde**, constructies met passer en liniaal waarvan je de punten kunt verslepen (zie [Meetkundige constructies](/tutorials/geometry-constructions))
- **Molecuul**, een 3D-structuur die je tijdens het presenteren kunt draaien (zie [Moleculen](/tutorials/molecules))
- **Periodiek systeem**, dat de gegevens en elektronen van elk element toont wanneer je ernaar wijst (zie [Periodiek systeem](/tutorials/periodic-table))
- **Bolfuncties**, getekend als lobben, een gekleurde bol, een trillende vorm, een hemelkaart of een tabel, om tijdens het presenteren te draaien (zie [Bolfuncties](/tutorials/spherical-harmonics))

De diagrameditor opent als venster op volledig scherm, met een donker canvas en een gereedschapspaneel aan de linkerkant.

## Vormen toevoegen

1. Klik op een vormtool in het linkerpaneel: **Rechthoek**, **Afgeronde rechthoek**, **Cirkel** of **Ruit**.
2. Klik ergens op het canvas om de vorm te plaatsen.
3. Na het plaatsen van een vorm schakelt de tool automatisch terug naar **Selecteren / Verplaatsen**.

## Tekstlabels toevoegen

- **Dubbelklik** op een vorm om direct op het canvas een label te typen.
- Of selecteer een vorm en typ in het veld **Label** in het linkerpaneel.

Druk op Enter of klik ergens anders om te bevestigen.

## Vormen verbinden met pijlen

1. Klik op de tool **Pijl** in het linkerpaneel.
2. Klik op de **bronvorm** (die wit oplicht).
3. Klik op de **doelvorm**.

Er wordt een pijl tussen de twee vormen getekend. Pijlen sluiten automatisch aan op de dichtstbijzijnde rand van elke vorm en passen zich aan wanneer je vormen verplaatst.

## Vormen opmaken

Kies vóór het plaatsen van een vorm kleuren in het onderdeel **Stijl**:

- **Opvulling**: de achtergrondkleur van de vorm (klik op de gearceerde knop voor geen opvulling)
- **Lijn**: de randkleur van de vorm

Wil je een bestaande vorm een andere opmaak geven, selecteer die dan en klik op **Kleuren toepassen** in het onderdeel Geselecteerd.

## Vormen verplaatsen en bewerken

- Klik op een vorm om die te selecteren (witte markering)
- Sleep om de vorm te verplaatsen
- Dubbelklik om het label te bewerken
- Klik op **Verwijderen** in het linkerpaneel om de vorm te verwijderen

## Het diagram invoegen

Klik op **Diagram invoegen** in de rechterbovenhoek. Het diagram wordt als SVG-element op de huidige dia ingevoegd. Je kunt het net als elk ander element van grootte veranderen en verplaatsen.

::: tip
De geëxporteerde SVG heeft een transparante achtergrond en past dus bij elke achtergrondkleur van een dia. De kleuren van vormen blijven precies zoals je ze hebt ingesteld.
:::

## Voorbeelden van toepassingen

- Diagrammen van softwarearchitectuur
- Processchema's
- Beslisbomen
- Diagrammen van netwerktopologie
- Conceptmaps
