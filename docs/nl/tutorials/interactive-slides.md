---
source: 7801c92541a5
---

# Links, klik- en aanwijsacties

Maak dia's die reageren op klikken en aanwijzen, net als een website: knoppen die naar een andere dia springen, tekst die naar een dia linkt, tabbladen die wisselen wat er te zien is, elementen die verschijnen als je erop klikt, labels die verschijnen zolang de aanwijzer boven een deel van een diagram staat, en kaarten die omdraaien of antwoorden die groen worden. Klik- en aanwijsacties werken tijdens het presenteren, in geëxporteerde HTML-bestanden en via deellinks.

## Tekst naar een dia laten linken

1. Dubbelklik op een tekstelement en selecteer de woorden die je wilt linken.
2. Klik op **Link toevoegen** in de tekstwerkbalk of druk op `Ctrl+K`.
3. Kies **Dia** bovenaan het dialoogvenster, kies de dia en klik op **Invoegen**.

Dialinks verwijzen naar de dia zelf en niet naar de positie ervan, dus ze blijven werken als je de volgorde van de dia's wijzigt. Kies in plaats daarvan **Webpagina** om naar een webadres te linken.

## Klikacties

Elk element kan iets doen als je er tijdens het presenteren op klikt:

1. Selecteer het element.
2. Open in het inspectievenster rechts het tabblad **Animeren** en zoek **Interacties**.
3. Kies bij **Bij klikken** wat er gebeurt:

| Bij klikken | Wat het doet |
|----------|--------------|
| Naar dia gaan | Springt naar de dia die je kiest |
| Volgende dia, Vorige dia | Gaat één dia vooruit of terug |
| Elementen tonen, verbergen of wijzigen | Toont, verbergt of wisselt andere elementen op dezelfde dia, of zet ze in een [toestand](#states) |
| Webpagina openen | Opent een `https://`-, `http://`- of `mailto:`-adres, in een nieuw tabblad tenzij je **In een nieuw tabblad openen** uitvinkt |

Elementen met een klikactie hebben een klein blauw label op het canvas, zoals **↗ Dia** of **◐ Tonen/verbergen**, en elementen met een aanwijsactie tonen **◑ Aanwijzen**.

Tijdens het presenteren tonen klikbare elementen een handje en reageren ze als je ze aanwijst. **Aanwijsstijl** bepaalt hoe: **Oplichten** (standaard), **Optillen**, **Vergroten** of **Niets**. Je kunt ze ook bereiken met `Tab` en aanklikken met `Enter` of `Space`.

Goed om te weten:

- Een klikactie op een gegroepeerd element geldt voor de hele groep, dus elk deel van een gegroepeerde knop werkt.
- HTML-embeds, p5.js-sketches, video, audio, tekeningen en plug-ins verwerken hun eigen klikken, dus die krijgen geen klik- of aanwijsactie. Een klik op of aanwijzing van iets anders kan ze wel tonen of verbergen.
- Een afbeelding met **Klik om te vergroten** of **Pop-uptekst** doet dat als je erop klikt. Zet die uit om de afbeelding een andere klikactie te geven.
- Een link in de tekst van een klikbaar element wordt gevolgd in plaats van de actie van het element.

## Aanwijsacties

Een element kan ook andere elementen tonen of verbergen zolang de aanwijzer erboven staat:

1. Selecteer het element.
2. Zet in **Interacties** de optie **Bij aanwijzen** op **Elementen tonen, verbergen of wijzigen**.
3. Zet elk element in de lijst op **Tonen** of **Verbergen**.

Tijdens het presenteren:

- Wat een aanwijzing toont of verbergt, keert terug zodra de aanwijzer van het element af gaat. Dat gebeurt pas na een ogenblik, zodat de aanwijzer over een tussenruimte naar een kaart kan gaan die de aanwijzing toont, en de kaart blijft staan zolang de aanwijzer erop staat.
- Als je met `Tab` naar het element gaat, wordt de aanwijzing ook getoond.
- Op een touchscreen zet één tik de aanwijzing aan en een tweede tik zet hem uit, net als een tik ergens anders. Heeft het element ook een klikactie, dan voert een tik in plaats daarvan de klikactie uit.
- Een aanwijzing gaat boven wat klikken hebben gedaan: een element dat door een klik verborgen is, wordt getoond zolang een aanwijzing het toont, en daarna weer verborgen.

### Hotspots

Om een kant-en-klare hotspot toe te voegen, open je **Invoegen** in de werkbalk en klik je onder **Interactief** op **Hotspot**. Daarmee voeg je een rond markeringspunt toe en een kaart die verschijnt zolang de aanwijzer boven het punt staat. Dubbelklik op de tekst van de kaart om die te bewerken en sleep het punt en de kaart naar de gewenste plek. Het vak en de tekst van de kaart zijn gegroepeerd, dus ze bewegen samen.

## Elementen tonen en verbergen

**Elementen tonen, verbergen of wijzigen** toont alles op de dia. Zet elk element op **Tonen**, **Verbergen** of **Wisselen** (bij klikken), of laat het op **—** staan. Een groep telt als één item, en als je op een naam klikt, wordt dat element geselecteerd. De lijst van een aanwijzing bevat het element zelf niet.

Om iets alleen te laten verschijnen bij klikken of aanwijzen, selecteer je het en vink je **Verborgen tot een klik of aanwijzing het toont** aan, bijvoorbeeld bij een antwoord dat een knop "Antwoord tonen" onthult. Als niets op de dia het toont, meldt het paneel dat.

Tijdens het presenteren vervagen elementen in en uit, en elke keer dat je naar een dia terugkeert, begint die weer zoals hij was.

## Tabbladen

Kant-en-klare tabbladen toevoegen:

1. Open **Invoegen** in de werkbalk en open onder **Interactief** de optie **Tabbladen**.
2. Klik op **2 tabbladen**, **3 tabbladen** of **4 tabbladen**.

Daarmee voeg je een rij tabknoppen boven een paneel toe. Klikken op een tabblad toont de eigen tekst ervan, met een balk onder het tabblad, en verbergt de tekst van de andere tabbladen. Tabblad 1 wordt eerst getoond.

- Wijzig de naam van een tabblad door het te selecteren en **Labeltekst** te wijzigen in het paneel Eigenschappen.
- Dubbelklik op de tekst van een tabblad om die te bewerken.
- Om het hele onderdeel te verplaatsen, trek je een selectievak eromheen. De delen zijn niet gegroepeerd, omdat een groep één klikactie deelt.

## Toestanden

Een element kan toestanden hebben: andere weergaven waarin een klik of aanwijzing het zet, met een vloeiende overgang. Een toestand kan de positie, grootte, rotatie, schaal en dekking van het element wijzigen, het omdraaien, de vulling, omtrek en het label van een vorm een andere kleur geven, de filters van een afbeelding wijzigen en het element voor al het andere plaatsen. Een toestand van een vorm kan er ook een andere vorm van maken, zoals een cirkel die een ster wordt: de ene omtrek gaat vloeiend over in de andere.

### Een toestand vastleggen

1. Selecteer het element.
2. Klik in **Interacties** naast **Toestanden** op **+ Toestand**. Een balk boven de dia meldt dat de toestand wordt vastgelegd.
3. Verplaats, vergroot of verklein, draai of verkleur het element op het canvas of in het paneel Eigenschappen. Deze wijzigingen gaan naar de toestand, en het element zelf blijft zoals het was. In het vak van de toestand stel je ook de **Duur** in, de versnelling (**Veer** schiet een beetje door), **Horizontaal omdraaien**, **Verticaal omdraaien**, **Schaal** en **Voor alles**, en voor een vorm de **Vorm** in de toestand (niet voor lijnen).
4. Klik op **Standaard**, klik op **Gereed** of druk op `Esc` om te stoppen.

Klik op de naam van een toestand om er meer wijzigingen in vast te leggen, en op **Standaard** om het element zelf te bewerken. **Begint als** bepaalt in welke toestand het element staat telkens als de dia wordt geopend. **Wijzigingen wissen** maakt een toestand leeg, en **Toestand verwijderen** verwijdert hem. Een element kan maximaal 8 toestanden hebben.

### Elementen in een toestand zetten

Als **Bij klikken** of **Bij aanwijzen** op **Elementen tonen, verbergen of wijzigen** staat, heeft de lijst eronder een onderdeel **Toestanden** met elk element dat toestanden heeft, inclusief dit element. Kies de toestand waarin een klik of aanwijzing het element zet, of **Standaard**. Een klik kan ook een toestand **Wisselen** (tussen die toestand en **Standaard**) of naar de **Volgende toestand** gaan. De toestand van een aanwijzing keert terug als de aanwijzing eindigt, net als wat die toont en verbergt.

Tijdens het presenteren gaat elke toestand in met zijn eigen duur en versnelling, en terug naar **Standaard** met de duur van de toestand die wordt verlaten. Elke keer dat je naar een dia terugkeert, beginnen de elementen weer in hun eerste toestand. Als in de systeeminstellingen van de kijker minder beweging is ingeschakeld, wijzigen toestanden direct.

### Toestanden stap voor stap wijzigen

Een element kan ook van toestand wisselen terwijl je met `→`, `Space` of een presenter door de dia stapt, net als een fragment:

1. Selecteer het element; het moet minstens één toestand hebben.
2. Klik onder **Toestanden** op **+ Stap**. Er verschijnt een rij **Bij stap 1 → Toestand**.
3. Stel het stapnummer in en de toestand waarnaar het element bij die stap gaat, of **Standaard**.

Stappen tellen mee met de fragmenten van de dia: een element dat bij stap 2 van toestand wisselt, doet dat bij dezelfde druk als de fragmenten met nummer 2. Een stap zonder fragmenten krijgt een eigen druk. Teruggaan maakt de wijziging ongedaan, en als je vanaf de volgende dia terugkeert, zie je de dia zoals hij aan het eind was. De **Tijdlijn** toont toestandswijzigingen bij de fragmenten van elke stap, gemarkeerd met ◆, en een pdf heeft een pagina voor elke stap, met de elementen in hun toestand van dat moment.

### Voorinstellingen met toestanden

- **Interactief ▾ → Omdraaikaart** voegt een voor- en achterkant toe die in 3D omdraaien als je erop klikt. Ze zijn gegroepeerd, en klikken op de kaart selecteert de kant die je ziet: wijzig de tekst ervan met **Labeltekst**. Om de achterkant te bewerken, kies je de naam van de kaart onder **Tonen op canvas**; dan zie je de dia nadat er op de kaart is geklikt.
- **Interactief ▾ → Quizantwoorden** voegt een vraag en drie antwoorden toe. Klikken op het eerste antwoord maakt het groen, de andere worden rood.
- **Inzoomen bij klikken**, onder **Toestanden** bij een element dat er nog geen heeft, voegt een toestand **Ingezoomd** toe die het element groter en vooraan naar het midden van de dia brengt, plus een klik die deze toestand wisselt.

## Tijdlijnen met gebeurtenissen

Een tijdlijnelement zet gebeurtenissen met een datum langs een lijn.

1. Open **Diagrammen** in de werkbalk en klik op **Tijdlijn**.
2. Selecteer de tijdlijn en stel in het rechterpaneel de datums bij **Begin** en **Einde** in, en de **Maatstreepafstand** (Auto, of elke 1, 10, 100 of 1000 jaar; lange periodes gaan over op hele jaren).
3. Geef onder **Gebeurtenissen** elke gebeurtenis een datum, een **Label** en eventueel een beschrijving en afbeelding, en plaats hem boven of onder de lijn.

Tijdens het presenteren opent een klik op een gebeurtenis met een afbeelding of een **Uitgebreide beschrijving (getoond bij vergroten)** die groter boven de tijdlijn; klik nogmaals om te sluiten. De kleuren van **Lijn**, **Punten** en tekst en de **Tekengrootte** staan in hetzelfde paneel.

## Dia's met verborgen elementen bewerken

Op een dia waar klikken of aanwijzingen dingen tonen of verbergen of toestanden wijzigen, bepaalt de balk **Tonen op canvas** boven de dia wat het canvas laat zien:

- **Bij openen**: de dia vóór klikken of aanwijzingen; dit is de standaard
- De naam van een klikbaar element, zoals **Tabblad 2**: de dia na die klik
- **Aanwijzen:** en de naam van een element, zoals **Aanwijzen: i**: de dia zolang de aanwijzer boven dat element staat
- **Alles**: elk element, waarbij de elementen die verborgen beginnen vervaagd worden getoond, en elk element zoals het is en niet in een toestand

Elementen worden getoond in de toestand waarin ze zouden staan, behalve het element dat je hebt geselecteerd: dat wordt getoond zoals het is, zodat je het kunt bewerken. Als je een tabblad of het markeringspunt van een hotspot selecteert, schakel je naar de bijbehorende weergave, zodat je de tekst van elk tabblad of de kaart van een hotspot kunt bewerken zonder dat de andere erboven liggen. Dit wijzigt alleen wat de editor toont en wordt niet opgeslagen in de presentatie.

## Waar klik- en aanwijsacties werken

| Waar | Klik- en aanwijsacties |
|-------|---------------|
| Presenteren | Ja |
| HTML exporteren, Offline HTML exporteren | Ja |
| Deellinks, GitHub Pages | Ja |
| PDF exporteren | Dialinks en klikacties linken naar de juiste pagina, en webpagina-acties worden weblinks. Elke dia wordt afgedrukt zoals hij opent, zonder aanwijzingen, en met elk element in zijn eerste toestand; elke stap krijgt een pagina. |
| PPTX exporteren | Nee |

**Diavoorbeeld** toont alleen de huidige dia, dus het is handig om tonen en verbergen uit te proberen, maar links naar andere dia's werken daar niet.

::: tip
Tijdens het presenteren toont de adresbalk de huidige dia als `#/s-…` in plaats van een nummer. Dat adres verwijst naar dezelfde dia, ook als je de volgorde van de presentatie wijzigt, dus je kunt het gerust delen.
:::

Als je een dia verwijdert waarnaar iets linkt, wordt eerst om bevestiging gevraagd. Bij het dupliceren van dia's, het importeren van dia's uit een andere presentatie en het maken van een presentatie op basis van een sjabloon blijven links en tonen/verbergen werken.
