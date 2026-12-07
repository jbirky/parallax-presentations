---
source: 8fc187bab00e
---

# Presentaties vertalen

Eén presentatie kan in meerdere talen worden gelezen. Je schrijft de dia's één keer, in de **taal van de inhoud**, en voegt daarna vertalingen toe. Elke vertaling heeft haar eigen tekst en, als de woorden meer ruimte nodig hebben, haar eigen vakgroottes. De dia's zelf (hun indeling, afbeeldingen, grafieken en animaties) worden gedeeld, dus een wijziging daarin zie je in elke taal terug.

Kijkers kiezen een taal in een menu naast **Volledig scherm**. Ook exports, Live Present en de presentatorweergave hebben elk een eigen taal.

## Voordat je begint: de taal van de inhoud

Vertalingen gaan uit van de taal waarin de dia's zijn geschreven.

1. Klik op **Instellingen** in de werkbalk van de editor.
2. Kies onder **Taal van de inhoud** de taal van de dia's.

Nieuwe presentaties krijgen de taal waarin Parallax wordt weergegeven op het moment dat je ze maakt. De instelling vertelt ook schermlezers, zoekmachines, woordafbreking en lettertypen in welke taal de dia's zijn.

## Een taal toevoegen

1. Zoek in **Instellingen** naar **Vertalingen** en kies een taal onder **Een taal toevoegen**.
2. De taal verschijnt in de lijst, met het aantal teksten per status: actueel, concepten, verouderd en ontbrekend.

Met het Free-abonnement op de gehoste site kan een presentatie in één taal worden vertaald. Met Pro en Team vertaal je in zoveel talen als je wilt. Een presentatie die al meer talen heeft, houdt die, maar met Free kunnen er geen talen meer bij. Zelfgehoste Parallax en de desktop-app hebben geen limiet.

Elke taal in de lijst heeft drie acties:

| Actie | Wat het doet |
| --- | --- |
| **Controleren** | Opent de controletabel voor die taal (zie hieronder) |
| **Maak dit de brontaal** | Maakt van die taal de eigen tekst van de dia's. De oude brontekst blijft bewaard als vertaling, dus er gaat niets verloren. Teksten zonder vertaling blijven zoals ze zijn en staan in de oude taal als ontbrekend |
| **Verwijderen** | Verwijdert de taal met al haar vertalingen en vakgroottes |

## Wat de status van een tekst betekent

Elke tekst in een vertaling heeft een van vier statussen:

| Status | Betekenis |
| --- | --- |
| **Ontbreekt** | Nog niet vertaald. Kijkers zien op die plek de brontekst |
| **Concept** | Door een machine vertaald (je browser, DeepL, Google of een AI) en nog niet gecontroleerd |
| **Verouderd** | Vertaald, maar de brontekst is sindsdien gewijzigd, dus de vertaling klopt misschien niet meer |
| **Actueel** | Vertaald en gecontroleerd |

Als een taal alleen concepten heeft en geen gecontroleerde teksten, staat ze in het taalmenu van de kijker als **Machinaal vertaald**.

## De controletabel

De controletabel toont alle teksten van één taal in dia-volgorde, met de dia, het soort element waarin de tekst staat, de brontekst, de vertaling en de status. De tabel opent aan de zijkant van de editor, zodat de dia in beeld blijft.

Je opent de tabel op een van deze manieren:

- Klik in **Instellingen** → **Vertalingen** op **Controleren** naast een taal.
- Kies in de schakelaar **Bewerkingstaal** in de werkbalk voor **Vertalingen controleren**, of klik op het aantal **te controleren** ernaast.

In de tabel:

- **Filter** op **Status** (ontbreekt, concept, verouderd, actueel) of op **Dia**.
- **Klik op een rij** om de bijbehorende dia in die taal te tonen.
- **Typ in het vertaalvak** om een vertaling te schrijven of te verbeteren. Die wordt opgeslagen zodra je het vak verlaat (of op Ctrl+Enter drukt, ⌘+Enter op een Mac) en telt als gecontroleerd (**Actueel**). Een vertaling die de tekst onbruikbaar zou maken, wordt geweigerd, met de reden onder het vak. Een grafiek waarvan de broncode niet meer te verwerken is, wordt bijvoorbeeld geweigerd.
- **Bevestigen** markeert één concept als gecontroleerd. **Alle concepten bevestigen** markeert alle concepten tegelijk.
- **Zo werkt het** opent deze pagina.

## Automatisch vertalen

Met de knoppen boven in de controletabel vertaal je alle **ontbrekende** en **verouderde** teksten in één keer. Concepten en actuele teksten blijven ongemoeid. Wat een machine schrijft, wordt opgeslagen als **concept**, zodat je het kunt controleren. Een verouderde vertaling wordt vervangen door het nieuwe concept.

Wat elke vertaler verstuurt en wat behouden blijft:

- **Tekstvakken** worden stuk voor stuk vertaald. Formules, bronvermeldingen en code erin blijven precies zoals ze zijn.
- **Sprekersnotities, de titel van de presentatie, voettekstdelen, labels van vormen en vragen en antwoorden van peilingen** worden als platte tekst vertaald.
- **Grafieken, diagrammen en muzieknotatie** zijn geschreven in eigen kleine talen, waarvan een vertaler de syntaxis zou breken. Die worden overgeslagen. Vertaal ze met de hand in de tabel, of met een AI-chat of -agent.

Tijdens het vertalen toont de tabel de voortgang en een knop **Stoppen**. Wat al vertaald was voordat je stopt, blijft bewaard.

### Met je browser

**Vertalen met je browser** gebruikt de vertaler die in Chrome is ingebouwd. Je teksten worden op je eigen computer vertaald en nergens naartoe gestuurd. De eerste keer dat je een talenpaar gebruikt, downloadt Chrome het taalmodel daarvoor, en de tabel laat zien hoe ver de download is.

De knop verschijnt alleen als de browser een vertaler voor beide talen heeft. Andere browsers tonen in plaats daarvan een melding.

### Met DeepL of Google, met je eigen sleutel

Je kunt vertalen met **DeepL** of **Google Translate** via je eigen account bij die dienst. Je betaalt de dienst rechtstreeks, en beide hebben een gratis tegoed.

1. Klik in de controletabel op **Vertaaldiensten**.
2. Plak je sleutel naast **DeepL** of **Google** en klik op **Opslaan**. Parallax controleert de sleutel eerst bij de dienst en vertelt je waarom als de dienst hem weigert.
3. Er verschijnt een knop **Vertalen met DeepL** of **Vertalen met Google**. Je sleutels werken in al je presentaties.

Een sleutel aanvragen:

- **DeepL:** meld je aan voor de [DeepL API](https://www.deepl.com/pro-api) (met het Free-abonnement vertaal je gratis 500.000 tekens per maand) en kopieer daarna de sleutel uit [de API-sleutels van je account](https://www.deepl.com/your-account/keys). Gratis sleutels eindigen op `:fx`.
- **Google:** maak in de [Google Cloud console](https://console.cloud.google.com) een project aan en koppel een factureringsaccount. De eerste 500.000 tekens per maand zijn gratis. Schakel daarna de **Cloud Translation API** in en maak onder **APIs & Services** → **Credentials** een **API key** aan. Beperk de sleutel tot de Cloud Translation API. Beperk hem niet per website: de server van Parallax doet de aanroepen, niet je browser.

Je sleutels worden versleuteld opgeslagen en worden nooit meer getoond of naar je browser gestuurd. Om er een te verwijderen, open je **Vertaaldiensten** en klik je op **Verwijderen**. De teksten die je vertaalt, worden naar de dienst gestuurd die je kiest, onder de eigen voorwaarden van die dienst. Er wordt niets naartoe gestuurd, tenzij je een sleutel toevoegt en op de bijbehorende knop klikt.

Als het vertalen halverwege stopt, vertelt de tabel waarom. Veelvoorkomende redenen zijn een opgebruikt tegoed, een geweigerde sleutel of een drukke dienst. De teksten die daarvoor al vertaald waren, blijven bewaard.

### Met een AI-chat

Elke AI-chat kan vertalen, en bij het heen en weer kopiëren blijft elke tekst aan zijn plek gekoppeld:

1. Klik op **Kopiëren voor een AI-chat**. Zo kopieer je instructies en alle ontbrekende of verouderde teksten, elk met een id.
2. Plak het in de chat. De AI antwoordt met één regel per tekst.
3. Klik op **Vertalingen plakken**, plak het antwoord van de AI en klik op **Toevoegen als concepten**.

Teksten die de AI verkeerd heeft gedaan, zoals een gewijzigde id of een grafiek die niet meer te verwerken is, worden als geweigerd vermeld, elk met de reden. De rest wordt als concept opgeslagen.

### Met een AI-agent (Claude en andere MCP-apps)

Als je een AI-app aan Parallax hebt gekoppeld (zie [AI-agents: Claude en MCP](./ai-agents.md)), kun je die vragen een presentatie te vertalen. Bijvoorbeeld: "Vertaal mijn presentatie *Stellar spots* naar het Spaans." De agent leest de teksten met `get_translatable`, schrijft ze als concepten met `set_translations` en kan met `check_deck` controleren of er tekst buiten zijn vak loopt. Je kunt de concepten in de controletabel zien binnenkomen en ze daarna zoals gewoonlijk controleren.

## Bewerken in een andere taal

De schakelaar **Bewerkingstaal** in de werkbalk toont de dia's in een van hun vertalingen. Terwijl je in een vertaling bewerkt:

- Laat een balk zien welke taal je bewerkt. Daarin kun je **Overschakelen naar** de brontaal.
- Kun je alleen **woorden** en **vakgroottes en -posities** wijzigen. Elke taal houdt haar eigen versie, dus een langere Duitse zin kan een breder vak krijgen zonder dat er in het Engels iets verschuift. Al het andere, zoals een dia toevoegen of een afbeelding wijzigen, wordt geweigerd, met een herinnering om terug te gaan naar de brontaal.
- Toont een geselecteerde tekst zijn status. Daar kun je een concept **Bevestigen**, of ernaast de brontekst **Tonen**.

## Als de dia's veranderen

Bewerk je de brontekst, dan worden de vertalingen ervan **verouderd**. Ze worden niet verwijderd: kijkers blijven de oude vertaling zien tot je die bijwerkt. Om bij te werken, open je de controletabel en filter je op **Verouderd** om ze met de hand te verbeteren, of je laat een vertaler opnieuw lopen, die alleen de ontbrekende en verouderde teksten opnieuw doet.

## Presenteren en delen in meerdere talen

**Het taalmenu van de kijker.** Een gedeelde link, een voorbeeldpresentatie en het venster **Presenteren** van de editor tonen een taalknop naast **Volledig scherm** zodra de presentatie vertalingen heeft. Kiest een kijker een taal, dan blijft die op dezelfde dia. Een gedeelde link onthoudt de keuze van de kijker voor de volgende keer.

**In welke taal een link opent.** Standaard opent een gedeelde link in de eigen taal van de kijker, als de presentatie die heeft, en anders in de brontaal. Wil je dat de link voor iedereen in één taal opent, open dan **Delen** en kies die taal onder **Opent in**. Kijkers kunnen nog steeds via het menu wisselen. Om zelf naar één taal te linken, voeg je `?lang=` en de taalcode toe aan de link, bijvoorbeeld `?lang=es`.

**Live Present.** Telefoons van het publiek tonen peilingen en hun vragen in de taal van de telefoon, als de presentatie die heeft. Iedereen stemt in dezelfde peiling, dus de resultaten worden samengevoegd.

**De presentatorweergave.** Als je in een vertaling presenteert, staat in de presentatorweergave **Presenteren in** met die taal, en worden de sprekersnotities in die taal getoond. Gebruik **Notities tonen in** de brontaal om in plaats daarvan je oorspronkelijke notities te lezen.

## Exports

In het menu **Exporteren** kies je bij **Taal** de taal voor exports naar PDF, PowerPoint, HTML en GitHub. **Offline HTML, alle talen** maakt één bestand dat zonder internet werkt en hetzelfde taalmenu heeft als een gedeelde link.

## Tips

- Vertalingen in talen die van rechts naar links worden geschreven, zoals Arabisch en Hebreeuws, worden van rechts naar links opgemaakt. Chinese, Japanse, Koreaanse en Arabische lettertypen worden geladen zodra een dia ze nodig heeft.
- Machinevertalingen zijn een vertrekpunt. Lees elk concept op zijn dia, want een langere vertaling past misschien niet in haar vak. Maak het vak in die taal breder of kort de tekst in.
- Vertalingen worden in de presentatie bewaard, dus ze worden mee opgeslagen en blijven in de versiegeschiedenis staan.
