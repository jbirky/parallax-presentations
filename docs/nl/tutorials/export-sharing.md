---
source: fb9f8c0b9afb
---

# Exporteren en delen

Parallax kan in meerdere formaten exporteren, zodat je je presentatie overal kunt delen: live op het web, offline op een congres of ingesloten in een document.

## HTML-export (standalone)

De standaard HTML-export maakt een **zelfstandig `.html`-bestand** dat reveal.js en andere onderdelen via een CDN laadt.

- Open je presentatie in de editor.
- Kies **Bestand › Exporteren › HTML**.
- Sla het `.html`-bestand op je computer op.
- Open het bestand in een willekeurige browser om te presenteren.

::: tip
Standalone HTML levert het kleinste bestand op, omdat onderdelen tijdens het afspelen via een CDN worden opgehaald. Gebruik het als je een internetverbinding verwacht.
:::

## Offline HTML

Offline HTML neemt alle externe CSS, JavaScript en lettertypen op in het bestand, zodat het **zonder internetverbinding** werkt.

- Kies **Bestand › Exporteren › Offline HTML**.
- Tijdens het exporteren worden alle CDN-onderdelen gedownload en in het bestand opgenomen. Dit kan een paar seconden duren.
- Het resulterende bestand is zelfstandig en kun je op een usb-stick zetten of per e-mail delen.

::: tip
Gebruik offline HTML als je presenteert op een congreslocatie waar de wifi onbetrouwbaar kan zijn, of als je dia's onder studenten verspreidt.
:::

## Eén dia als HTML

Kies **Bestand › Exporteren › Deze dia als HTML** om alleen de huidige dia te downloaden, als een eigen pagina.

## Met aantekeningen

Als je tijdens het presenteren op de dia's hebt getekend, exporteert **Bestand › Exporteren › Met aantekeningen…** de presentatie met de inkt van een sessie erop (zie [Tekenen op dia's](./drawing-on-slides.md)).

## PDF

Exporteer een **drukklare pdf** via het afdrukvenster van de browser, met de afdrukstijlen van reveal.js.

- Kies **Bestand › Exporteren › PDF**.
- De editor opent in een nieuw tabblad een weergave die geschikt is om af te drukken, met alle fragmenten uitgeklapt.
- Druk op **Ctrl+P** (of Cmd+P) en kies 'Opslaan als pdf' in het afdrukvenster.
- Zet de marges op 'Geen' voor het beste resultaat.

::: warning
De pdf-export gebruikt de afdrukfunctie van de browser. Complexe indelingen, eigen lettertypen of TikZ-diagrammen kunnen er iets anders uitzien dan op het scherm. Controleer het afdrukvoorbeeld voordat je het bestand definitief maakt.
:::

## PPTX (PowerPoint)

Exporteer een **PowerPoint-compatibel `.pptx`-bestand** om te bewerken in Microsoft Office, Google Slides of LibreOffice Impress.

- Kies **Bestand › Exporteren › PowerPoint (.pptx)**.
- Tekst, afbeeldingen en eenvoudige vormen worden geëxporteerd als bewerkbare PowerPoint-elementen.
- Afbeeldingen behouden hun bijsnijding en passing. Een afbeelding die via een andere website is gekoppeld, laat zich soms niet kopiëren; de editor toont welke zijn weggelaten. Upload die in plaats daarvan naar de presentatie.
- Complexe elementen zoals LaTeX-blokken worden in de PPTX als afbeeldingen opgenomen.

## Deelbare links

Maak een **deelbare URL** waarmee anderen je presentatie direct in hun browser kunnen bekijken, zonder iets te installeren.

- Klik op **Delen** (naast **Presenteren**) → **Link delen…**.
- Klik op **Delen inschakelen** en klik daarna op de link om die te kopiëren. Iedereen met de link kan de presentatie in de presentatiemodus bekijken, zonder te kunnen bewerken.
- Met **Delen uitschakelen** werkt de link niet meer. Als je opnieuw deelt, wordt er een nieuwe link gemaakt.
- Wil je iemand laten bewerken, kies dan **Delen** → **Bewerkers…** en stuur een uitnodigingslink (zie [Samen bewerken](./editing-with-others.md)).

::: tip
Delen kan alleen in de cloudversie op parallax-presentations.com. De zelfgehoste versie en de desktopapp bewaren alles op je computer; deel daarvandaan in plaats daarvan een geëxporteerd HTML-bestand.
:::

## GitHub-synchronisatie en hosting

Push je presentaties naar een **GitHub-repository** en host ze gratis met **GitHub Pages**, zonder aparte hosting in te richten.

### GitHub instellen

1. Open een presentatie, klik rechtsboven op **Synchroniseren** (naast **Delen**) en kies **GitHub…**.
2. Vul de **eigenaar van de repository** (je gebruikersnaam of organisatie) en de **naam van de repository** in.
3. Maak een [Personal Access Token](https://github.com/settings/tokens) met de scope `repo` en plak die in het tokenveld.
4. Stel eventueel een **Pages-URL** in als je een eigen domein gebruikt (bijv. `https://yoursite.com/presentations`). Laat je dit leeg, dan wordt `https://<owner>.github.io/<repo>` gebruikt.
5. Klik op **Instellingen opslaan**.

Deze instellingen sla je één keer op en worden voor al je presentaties gebruikt.

### Een presentatie pushen

1. Kies **Synchroniseren › GitHub…**, voer eventueel een commitbericht in en klik op **Naar GitHub pushen**.
2. Parallax exporteert een zelfstandig `presentation.html` en het onbewerkte `presentation.json` naar een map die naar de titel van je presentatie is genoemd. Inkt die je tijdens het presenteren hebt getekend, wordt niet meegenomen.
3. Alle afbeeldingen en andere onderdelen waarnaar de presentatie verwijst, worden samen met de HTML geüpload naar een submap `assets/`.
4. In de hoofdmap van de repository wordt automatisch een `README.md` gemaakt met links naar al je gepushte presentaties.

Elke push maakt een nieuwe commit, zodat je de volledige versiegeschiedenis van elke presentatie in de repository hebt.

### Hosten op GitHub Pages

Na het pushen kun je je presentaties met GitHub Pages als live website aanbieden:

1. Ga op GitHub naar je repository → **Settings → Pages**.
2. Kies onder **Source** de branch (meestal `main`) en de map (`/ (root)`).
3. Klik op **Save**. GitHub publiceert je site binnen een minuut of twee.
4. Je presentaties staan nu online op `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

De automatisch gemaakte `README.md` bevat directe links naar elke presentatie. Je kunt deze links met iedereen delen: ze laden meteen in elke browser, zonder inloggen of software.

::: tip
Heb je meerdere presentaties in één repository, dan krijgt elke presentatie een eigen map. Push er zoveel als je wilt: de index in de README wordt bij elke push automatisch bijgewerkt.
:::

### Versiegeschiedenis via GitHub

Parallax kan ook de commitgeschiedenis van GitHub ophalen, zodat je eerdere versies van een presentatie kunt bekijken en terugzetten:

- Kies **Geschiedenis** (naast Delen) in de editor.
- Blader door eerdere commits met tijdstempels en berichten.
- Klik op een versie om er een voorbeeld van te zien en zet die zo nodig terug.

Zo heb je versiebeheer op basis van git, naast het ingebouwde systeem met momentopnamen.
