---
source: 1c7a4f39fbe1
---

# Bronvermeldingen en literatuurlijst

Parallax heeft een ingebouwde manager voor bronvermeldingen. Daarmee importeer je referenties uit BibTeX-bestanden of je Zotero-bibliotheek, voeg je verwijzingen in tekst in, vul je bronvermeldingen bij afbeeldingen en moleculen automatisch in en maak je een referentiedia aan het eind van je presentatie.

## De literatuurlijst openen

Kies **Extra › Bronvermeldingen en literatuurlijst…** om de literatuurlijst te openen. Je kunt hem ook openen via de knop **Instellingen** rechtsboven (de instellingen van de presentatie), met **Literatuurlijst beheren**.

Het venster heeft drie tabbladen:

- **Bibliotheek**: je geïmporteerde referenties zoeken, bekijken, ordenen en citeren
- **BibTeX importeren**: een `.bib`-bestand plakken of uploaden
- **Zotero**: verbinding maken met je Zotero-bibliotheek en items importeren

## Referenties importeren

### Uit een BibTeX-bestand

1. Open de literatuurlijst en ga naar het tabblad **BibTeX importeren**.
2. Klik op **.bib-bestand uploaden** om een bestand te kiezen, of plak BibTeX-items rechtstreeks in het tekstvak.
3. Klik op **Items importeren**. Artikelen die al in je bibliotheek staan, worden overgeslagen en het tabblad Bibliotheek laat zien wat er is overgeslagen (zie [Duplicaten](#duplicates)).

De gangbare BibTeX-itemtypen worden ondersteund: `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc` en meer.

### Uit Zotero

1. Open de literatuurlijst en ga naar het tabblad **Zotero**.
2. Voer je **numerieke gebruikers-ID** en **API-sleutel** in. Je vindt ze allebei op [zotero.org/settings/keys](https://www.zotero.org/settings/keys). De gebruikers-ID is het nummer bovenaan die pagina (niet je gebruikersnaam).
3. Klik op **Verbinden met Zotero**. Je collecties en items worden geladen.
4. Blader door je bibliotheek of zoek op titel, auteur of jaar. Filter met de keuzelijst voor collecties op map.
5. Klik op **Importeren** naast afzonderlijke items, of op **Alle zichtbare importeren** om alles op de huidige pagina toe te voegen.

::: tip
Zotero-items die al in je literatuurlijst staan, krijgen het label 'Toegevoegd', zodat je niet per ongeluk duplicaten importeert. Een item krijgt het label 'In bibliotheek' als hetzelfde artikel op een andere manier is binnengekomen, bijvoorbeeld uit een .bib-bestand onder een andere sleutel. Wijs het aan om te zien met welk item het overeenkomt.
:::

### Duplicaten

Een artikel dat twee keer is geïmporteerd, bijvoorbeeld een keer uit een .bib-bestand en een keer uit Zotero, zou twee keer op de referentiedia staan, omdat de twee kopieën verschillende citatiesleutels hebben. Daarom vergelijkt Parallax artikelen en niet alleen sleutels: twee items zijn hetzelfde artikel als ze dezelfde DOI hebben, of, als een van beide geen DOI heeft, dezelfde titel en hetzelfde jaar. Hoofdletters, accolades, leestekens en accenten in titels maken niet uit. Twee items met verschillende DOI's worden altijd apart gehouden, zodat een preprint en de gepubliceerde versie allebei vermeld kunnen worden.

Bij het importeren wordt elk item overgeslagen dat op deze manier al in de bibliotheek staat. Kopieën die al in een bibliotheek staan, worden in het tabblad Bibliotheek gemarkeerd met **duplicaat van** en de sleutel van de eerste kopie. Verwijder de kopie die je dia's niet citeren, de kopie met een streepje in plaats van een nummer. Worden ze allebei geciteerd, verwijder dan de gemarkeerde kopie en citeer de andere op die plek.

## Citatiestijlen

Kies in het tabblad **Instellingen** van de literatuurlijst tussen twee stijlen:

| Stijl | Voorbeeld | Beschrijving |
|---|---|---|
| Genummerd | [1], [2], [3] | Nummers uit de citatie-index (zie [Instellingen](#settings)) |
| Auteur-jaar | (Smith, 2020) | Achternaam van de eerste auteur en jaar |

## Verwijzingen in tekst invoegen

1. Klik in een **tekstelement** op je dia, zodat de cursor actief is.
2. Open de literatuurlijst (**Extra › Bronvermeldingen en literatuurlijst…**).
3. Klik in het tabblad **Bibliotheek** op de knop **Citeren** naast de referentie die je wilt invoegen.
4. Er wordt een opgemaakte verwijzing (bijv. `[1]` of `(Smith et al., 2020)`) op de plek van de cursor ingevoegd. Die vormt één geheel, net als een formule: hij wordt als geheel verplaatst en verwijderd, en hij onthoudt naar welk item hij verwijst.

::: warning
Je moet een tekstelement aan het bewerken zijn voordat je het venster opent. Is er geen tekstcursor actief, dan kan de knop Citeren de verwijzing nergens invoegen.
:::

## Bronvermeldingen bij afbeeldingen en moleculen

Als je een afbeelding of molecuul selecteert, toont het rechterpaneel een sectie **Bronvermelding** met de velden Tekst en Link. Deze velden werken samen met je literatuurlijst:

1. Selecteer een afbeelding of molecuul op het canvas.
2. Zoek in het rechterpaneel de sectie **Bronvermelding**.
3. Begin in het veld **Tekst** een auteursnaam, titel, jaar of BibTeX-sleutel te typen.
4. Er verschijnt een keuzelijst met overeenkomende items uit de literatuurlijst. Klik op een item om het te kiezen.
5. Het tekstveld wordt automatisch ingevuld met de auteur en het jaar (bijv. 'Smith et al. (2020)') en het linkveld met de DOI-URL van het artikel.
6. Komt geen item uit de literatuurlijst overeen, dan kun je vrij tekst typen.

Een bijschrift dat van een item is gemaakt, blijft naar dat item verwijzen, ook als je de tekst bewerkt. Onder de velden staat bij **Citeert …** welk item het is; klik daar op **×** om de verwijzing te verbreken. Ook als je het veld Tekst leegmaakt, wordt de verwijzing vergeten.

Bij een molecuul uit PubChem kan de bronvermelding ook automatisch worden opgehaald: zie [PubChem citeren](/tutorials/molecules#citing-pubchem).

De weergave van de bronvermelding kun je instellen op **Bijschriftbalk** (onder de afbeelding) of **Zijvermelding** (verticale tekst langs de rechterrand van de dia).

## Referentiedia

Zodra je dia's ten minste één item citeren, wordt er automatisch een dia **Referenties** aan het eind van je presentatie aangemaakt. Je hoeft die niet zelf te maken of bij te houden.

De referentiedia bevat:

- Genummerde referenties met auteur, jaar, titel, tijdschrift/plaats van publicatie, jaargang en pagina's
- Klikbare DOI-links waar beschikbaar, en anders een link naar de URL van het item, met de naam van de site (bij een PubChem-record `pubchem.ncbi.nlm.nih.gov`)
- Automatisch een indeling in twee kolommen bij meer dan 8 referenties

Alleen items die je echt citeert, worden in de index opgenomen. Een item dat
ongeciteerd in de bibliotheek staat, krijgt geen nummer en komt niet op de dia. Het
tabblad Bibliotheek toont er een streepje in plaats van een nummer bij, en de kop
telt hoeveel van je items geciteerd worden.

De dia verschijnt als laatste dia overal waar de presentatie verschijnt: in de presentatiemodus, via deellinks
en in de live viewer, in een HTML-export en in een PDF-export. In de editor staat hij als laatste in
het diapaneel, gemarkeerd met **REF**; selecteer hem om een voorbeeld te zien, gemarkeerd met
**Automatisch gegenereerd**. Je kunt hem niet bewerken: wil je veranderen wat erop staat, bewerk dan je
literatuurlijst, niet de dia. De enige export waarin hij ontbreekt is PowerPoint,
omdat dat formaat geen opgemaakte referentielijst met links kan bevatten.

## Instellingen

Het tabblad **Instellingen** van de literatuurlijst bevat de twee keuzes die bepalen
hoe verwijzingen worden genummerd.

**Citatiestijl**: nummers in de stijl `[1]`, of `(Auteur, Jaar)`.

**Indexvolgorde**: hoe de nummers worden toegekend:

| Volgorde | Nummering |
|-------|-----------|
| Presentatievolgorde | In de volgorde waarin verwijzingen voor het eerst voorkomen: dia voor dia, en binnen een dia van boven naar onder en van links naar rechts |
| Alfabetische volgorde | Op achternaam van de eerste auteur, dan jaar, dan titel |

Onder de twee instellingen toont het tabblad de index zelf, met elk geciteerd item en
het nummer dat het nu heeft, zodat je meteen ziet wat een wijziging doet.

De volgorde van de items in het tabblad **Bibliotheek** heeft geen invloed meer op de nummering;
die bepaalt alleen hoe je bibliotheek is geordend.

### Hoe verwijzingen gelijk blijven lopen

Een verwijzing die je met **Citeren** invoegt, onthoudt *naar welk* item hij verwijst, niet
alleen het nummer dat hij op dat moment toonde. Wijzig je de stijl of de volgorde, dan volgt elke
verwijzing mee, op het canvas en in elke export.

Verwijzingen die eerder zijn gemaakt, en elke `[1]` die je met de hand hebt getypt, bevatten alleen een
nummer. Het tabblad Instellingen herkent ze en biedt **Verwijzingen koppelen en hernummeren** aan.
Daarmee wordt elke verwijzing gekoppeld aan het item waarnaar het nummer in de bibliotheek verwees,
en in de index opgenomen.

## Je literatuurlijst beheren

In het tabblad **Bibliotheek** van de literatuurlijst kun je:

- **Zoeken** met het vak boven de lijst: het zoekt in titel, auteurs, jaar, tijdschrift en citatiesleutel, en elk woord dat je typt moet ergens in het item voorkomen, in willekeurige volgorde (`brown 2016` vindt Brown et al. 2016). Accenten maken niet uit, dus `schrodinger` vindt Schrödinger. Druk op Esc om het vak leeg te maken. Tijdens het zoeken zijn de pijlen uitgeschakeld, omdat de buren van een item verborgen kunnen zijn.
- Items **ordenen** met de pijlknoppen omhoog/omlaag. Dit ordent de bibliotheek zelf; de nummering volgt de indexvolgorde die in **Instellingen** is ingesteld.
- Een item **verwijderen** door op de X-knop te klikken. Citeren je dia's het, dan verdwijnt het uit de index en van de referentiedia, en houden de verwijzingen het label dat ze het laatst toonden; citeer op die plekken dus een ander item. Het nummer naast elk item laat zien of het geciteerd wordt: een streepje betekent van niet.
- Een item **citeren** door op de knop Citeren te klikken (terwijl je een tekstelement bewerkt).

Wijzigingen worden automatisch met je presentatie opgeslagen.
