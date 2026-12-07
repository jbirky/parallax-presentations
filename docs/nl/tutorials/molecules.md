---
source: 48c4becfb25f
---

# Moleculen

Zet een 3D-molecuul of -eiwit op een dia, uit PubChem, de Protein Data Bank of een eigen structuurbestand. Je kunt het op het canvas draaien en inzoomen, en tijdens het presenteren kunnen jij en je publiek het draaien. Moleculen worden getekend met [3Dmol.js](https://3dmol.org).

## Een molecuul toevoegen

1. Open **Diagrammen** in de werkbalk en klik op **Molecuul**.
2. Kies waar de structuur vandaan komt:
   - **PubChem**: typ de naam of CID van een verbinding (`caffeine`, `aspirin`, `2519`). Je krijgt de 3D-vorm die PubChem ervoor heeft berekend.
   - **Protein Data Bank**: typ een PDB-ID (`1UBQ`, `4HHB`). Items die te groot zijn voor het PDB-formaat komen als mmCIF.
   - **Bestand**: upload een PDB-, mmCIF-, SDF-, MOL-, MOL2-, XYZ-, PQR- of GRO-bestand van maximaal 50 MB.
3. Klik op **Toevoegen**.

De structuur wordt net als een geüploade afbeelding in de presentatie opgeslagen, dus voor het presenteren heb je PubChem, de PDB of internet niet nodig.

Wil je later een andere structuur gebruiken, selecteer dan het molecuul en klik in het rechterpaneel op **Molecuul wijzigen…**. Je stijlinstellingen blijven behouden.

## Draaien

Als een molecuul op het canvas is geselecteerd, en altijd tijdens het presenteren:

- Sleep om het te draaien.
- Scroll om te zoomen.
- Sleep met Ctrl ingedrukt (of met de middelste muisknop) om het te verschuiven.

Wil je het element zelf op het canvas verplaatsen, klik dan eerst ernaast en sleep het daarna.

## Beginweergave

Een molecuul begint passend in beeld. Wil je dat het vanuit een andere hoek begint, draai het dan op het canvas en klik in het rechterpaneel op **Deze weergave behouden**. Met **Weergave herstellen** ga je terug naar passend in beeld.

## Stijl

| Instelling | Wat het doet |
|---|---|
| **Stijl** | **Auto** tekent eiwitten en nucleïnezuren als cartoon en al het andere als bal-en-stok. Je kunt ook kiezen voor Cartoon, Bal-en-stok, Stokken, Ruimtevullend of Draadmodel. In een cartoon worden liganden en ionen getekend als bal-en-stok met groene koolstofatomen, en wordt water weggelaten. |
| **Kleur** | **Auto** kleurt een cartoon als regenboog van de N-terminus naar de C-terminus, en atomen per element. Je kunt ook kleuren per element, per keten, als regenboog of per secundaire structuur. |
| **Achtergrond** | Standaard transparant, zodat de dia erachter zichtbaar is. Vink **Transparant** uit om het een eigen kleur te geven. |
| **Waterstofatomen tonen** | Tekent waterstofatomen als het bestand die bevat. |
| **Oppervlak tonen** | Voegt een doorschijnend moleculair oppervlak toe. Bij grote eiwitten duurt het berekenen daarvan een paar seconden. |
| **Vanzelf draaien** | Laat het langzaam ronddraaien zolang het te zien is. Als je het vastpakt, stopt het draaien. |

## PubChem citeren

Voor een verbinding uit PubChem klik je in het rechterpaneel, in het onderdeel **Bronvermelding**, op **PubChem citeren**. Parallax haalt het record van de verbinding op bij PubChem en:

- voegt de bronvermelding van PubChem toe aan je bibliotheek, zoals de knop **Cite** van PubChem die geeft: *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, met een link naar het record, en
- vermeldt onder het molecuul **PubChem CID 2519**, met een link naar de 3D-conformer van de verbinding. Zo wil PubChem dat een hergebruikte 3D-structuur wordt vermeld.

Het onderschrift verwijst naar het item in de bibliotheek, zodat het record op de [dia met bronnen](/tutorials/citations#references-slide) staat. Citeer je dezelfde verbinding opnieuw, dan wordt het bestaande item gebruikt. Je kunt de tekst, kleur en plaatsing van het onderschrift aanpassen, net als bij een afbeelding ([Bronvermeldingen bij afbeeldingen](/tutorials/citations#image-and-molecule-citations)).

## Afdrukken en exporteren

- **PDF**: tekent het molecuul zoals het begint, stilstaand.
- **Offline HTML**: bevat de structuur zelf, maar laadt 3Dmol.js van internet, zoals 3D-modellen hun viewer laden.
- **PowerPoint (.pptx)**: laat moleculen weg, net als andere ingesloten elementen.

Klikken op een molecuul draait het, dus het kan geen eigen klikactie hebben. Een klik of hover op een ander element kan het wel tonen of verbergen.

## Chemische vergelijkingen

Gebruik `\ce{…}` om een reactie in een tekstvak of LaTeX-blok te schrijven. Zie [Chemische vergelijkingen](/tutorials/using-latex#chemical-equations).
