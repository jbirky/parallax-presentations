---
source: 16e0c5ce3a48
---

# Exporteren en delen

Parallax ondersteunt meerdere exportformaten, zodat je je presentatie in elke situatie kunt delen: live op het web, offline op een congres of ingesloten in een document.

## HTML-export (zelfstandig)

De standaard HTML-export maakt een **zelfstandig `.html`-bestand** dat reveal.js en andere bestanden via een CDN laadt.

- Open je presentatie in de editor.
- Kies **Bestand › Exporteren › HTML**.
- Sla het `.html`-bestand op je computer op.
- Open het bestand in een willekeurige browser om te presenteren.

::: tip
Zelfstandige HTML is het kleinste bestandsformaat, omdat de bestanden tijdens het presenteren via een CDN worden opgehaald. Gebruik het als je een internetverbinding verwacht.
:::

## Offline HTML

Offline HTML neemt alle externe CSS, JavaScript en lettertypen op in het bestand zelf, zodat het **zonder internetverbinding** werkt.

- Kies **Bestand › Exporteren › Offline HTML**.
- Bij het exporteren worden alle CDN-bestanden gedownload en in het bestand opgenomen. Dit kan een paar seconden duren.
- Het resulterende bestand is zelfstandig en kun je naar een USB-stick kopiëren of per e-mail delen.

::: tip
Gebruik offline HTML als je presenteert op een congreslocatie waar de wifi onbetrouwbaar kan zijn, of als je dia's aan studenten uitdeelt.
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
- Stel de marges in op 'Geen' voor het beste resultaat.

::: warning
De pdf-export gebruikt de afdrukfunctie van de browser. Complexe indelingen, eigen lettertypen of TikZ-diagrammen kunnen er iets anders uitzien dan op het scherm. Bekijk het afdrukvoorbeeld voordat je de pdf definitief maakt.
:::

## PPTX (PowerPoint)

Exporteer een **met PowerPoint compatibel `.pptx`-bestand** om te bewerken in Microsoft Office, Google Slides of LibreOffice Impress.

- Kies **Bestand › Exporteren › PowerPoint (.pptx)**.
- Tekst, afbeeldingen en eenvoudige vormen worden geëxporteerd als bewerkbare PowerPoint-elementen.
- Afbeeldingen behouden hun bijsnijding en schaling. Een afbeelding die via een andere website is gekoppeld, laat zich mogelijk niet kopiëren; de editor toont welke afbeeldingen zijn weggelaten. Upload die in plaats daarvan naar de presentatie.
- Complexe elementen zoals LaTeX-blokken worden in de PPTX als afbeelding opgenomen.

## Deelbare links

Maak een **deelbare URL** waarmee anderen je presentatie direct in hun browser kunnen bekijken, zonder iets te installeren.

- Klik op **Delen** (naast **Presenteren**) → **Link delen…**.
- Klik op **Delen inschakelen** en klik daarna op de link om die te kopiëren. Iedereen met de link kan de presentatie bekijken in de presentatiemodus, zonder iets te kunnen wijzigen.
- **Delen uitschakelen** zorgt ervoor dat de link niet meer werkt. Als je opnieuw deelt, wordt er een nieuwe link gemaakt.
- Wil je iemand laten bewerken, kies dan **Delen** → **Bewerkers…** en stuur diegene een uitnodigingslink (zie [Samen bewerken](./editing-with-others.md)).

::: tip
Delen kan alleen in de cloudversie op parallax-presentations.com. De zelf gehoste versie en de desktop-app bewaren alles op je computer; deel daarvandaan in plaats daarvan een geëxporteerd HTML-bestand.
:::

## Synchroniseren met en hosten op GitHub

Push je presentaties naar een **GitHub-repository** en host ze gratis met **GitHub Pages**, zonder aparte hosting in te richten.

### GitHub instellen

1. Open een presentatie, klik rechtsboven op **Synchroniseren** (naast **Delen**) en kies **GitHub…**.
2. Vul de **eigenaar van de repository** (je gebruikersnaam of organisatie) en de **naam van de repository** in.
3. Maak een [Personal Access Token](https://github.com/settings/tokens) met de scope `repo` en plak dit in het tokenveld.
4. Stel eventueel een **Pages-URL** in als je een eigen domein gebruikt (bijv. `https://yoursite.com/presentations`). Laat je dit leeg, dan wordt standaard `https://<owner>.github.io/<repo>` gebruikt.
5. Klik op **Instellingen opslaan**.

Deze configuratie sla je één keer op en wordt voor al je presentaties gebruikt.

### Een presentatie pushen

1. Kies **Synchroniseren › GitHub…**, voer eventueel een commitbericht in en klik op **Pushen naar GitHub**.
2. Parallax exporteert een zelfstandig `presentation.html` en het onbewerkte `presentation.json` naar een map die naar de titel van je presentatie is genoemd. Inkt die je tijdens het presenteren hebt getekend, wordt niet meegenomen.
3. Alle afbeeldingen en andere bestanden die in de presentatie worden gebruikt, worden samen met de HTML geüpload naar een submap `assets/`.
4. In de hoofdmap van de repository wordt automatisch een `README.md` gemaakt met links naar al je gepushte presentaties.

Elke push maakt een nieuwe commit, zodat je van elke presentatie in de repository de volledige versiegeschiedenis hebt.

### Hosten op GitHub Pages

Na het pushen kun je je presentaties met GitHub Pages als live website publiceren:

1. Ga op GitHub naar je repository → **Settings → Pages**.
2. Selecteer onder **Source** de branch (meestal `main`) en de map (`/ (root)`).
3. Klik op **Save**. GitHub publiceert je site binnen een paar minuten.
4. Je presentaties staan nu online op `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

De automatisch gemaakte `README.md` bevat directe links naar elke presentatie. Je kunt deze links met iedereen delen: ze laden direct in elke browser, zonder inloggen of software.

::: tip
Heb je meerdere presentaties in één repository, dan krijgt elke presentatie een eigen map. Push er zoveel als je wilt: de index in de README wordt bij elke push automatisch bijgewerkt.
:::

### Versiegeschiedenis via GitHub

Parallax kan ook de commitgeschiedenis van GitHub ophalen, zodat je eerdere versies van een presentatie kunt bekijken en terugzetten:

- Kies **Bestand › Versiegeschiedenis…** in de editor.
- Blader door eerdere commits met tijdstempels en berichten.
- Klik op een versie om een voorbeeld te bekijken en zet die zo nodig terug.

Zo heb je naast de ingebouwde momentopnamen ook versiebeheer via git.
