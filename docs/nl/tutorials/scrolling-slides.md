---
source: 39bff68efd5d
---

# Scrollende dia's

Een dia is normaal gesproken één scherm. Geef je een dia een hoger of breder canvas, dan wordt het een scrollende dia: het publiek ziet steeds één scherm, en jij scrolt door de rest voordat je verdergaat, omlaag of opzij. Omlaag scrollen is handig voor alles wat te lang is voor één scherm maar niet in losse dia's moet worden opgeknipt, zoals een afleiding, een hoge figuur of een uitleg van code. Opzij scrollen is handig voor een tijdlijn, een breed panorama of een proces dat je van links naar rechts leest.

## Een dia laten scrollen

1. Klik op een leeg deel van het canvas, zodat er geen element geselecteerd is.
2. Open in de inspector rechts het tabblad **Dia**, dan **Geavanceerd** en dan **Scrollen**.
3. Kies **↓ Omlaag** of **→ Opzij**.
4. Kies hoe lang het canvas is: **1.5×**, **2×** of **3×** het scherm, of typ een hoogte (of breedte) in pixels en druk op `Enter` (maximaal 8 schermen).

Het canvas krijgt de nieuwe grootte en zoomt uit zodat het past. Een stippellijn geeft aan waar elk scherm eindigt, met de labels **scherm 2**, **scherm 3** enzovoort, en de dia krijgt een badge **SCROLLEN ↓ 2×** of **SCROLLEN → 2×** op het canvas en **⇕ 2×** of **↔ 2×** op de miniatuur. Je kunt overal op het canvas elementen plaatsen.

Een dia scrolt maar in één richting tegelijk. Als je wisselt tussen **Omlaag** en **Opzij**, blijft het aantal schermen gelijk, maar de elementen blijven waar ze staan. Elementen op een later scherm vallen dan buiten het canvas totdat je ze verplaatst of terugwisselt.

Kies **Uit** om terug te gaan naar één scherm. Elementen buiten het eerste scherm houden hun plek, dus er gaat niets verloren; ze zijn alleen niet zichtbaar totdat het canvas weer langer is, en de sectie **Scrollen** laat zien hoeveel het er zijn.

Een achtergrond met een kleurverloop of afbeelding beslaat het hele canvas en scrolt mee, zoals in de editor. De voettekst en het paginanummer blijven onderaan het scherm staan.

## Een element vastzetten

Een vastgezet element blijft op het scherm staan terwijl de rest erlangs scrolt, zoals een titel die op zijn plek blijft of een figuur waarnaar een kolom tekst verwijst.

1. Selecteer het element.
2. Vink in het paneel **Eigenschappen** de optie **Vastzetten tijdens scrollen** aan. Deze optie zie je alleen op een scrollende dia.

Een vastgezet element wordt op het scherm geplaatst in plaats van op het canvas, dus het staat binnen het eerste scherm. In de editor krijgt het het label **VASTGEZET**.

## Presenteren

Je scrolt door een scrollende dia met het muiswiel, het trackpad of een vinger. Met de toetsen scrol je niet: `→`, `Space` en `Page Down` gaan naar de volgende dia (of tonen het volgende fragment), en `←` en `Page Up` gaan terug, net als op elke andere dia. Zo wisselt een presentatieklikker altijd van dia.

| Invoer | Op een dia die omlaag scrolt | Op een dia die opzij scrolt |
|-------|------------------------------|----------------------------------|
| Muiswiel, trackpad | Scrolt de dia, ook boven HTML- en p5-embeds, tenzij de embed het wiel zelf gebruikt (bijvoorbeeld een grafiek waarin je kunt zoomen) | Scrolt de dia opzij; een gewoon wiel dat op en neer draait werkt ook |
| Aanraken | Op en neer slepen scrolt de dia; opzij vegen wisselt van dia | Opzij vegen scrolt de dia; een veegbeweging die aan het eind begint gaat naar de volgende dia, en een aan het begin gaat terug |
| Toetsen | Wisselen van dia en tonen fragmenten, net als op elke dia | Wisselen van dia en tonen fragmenten, net als op elke dia |

Kom je vanaf de vorige dia op een scrollende dia, dan begint die bij het begin. Ga je er vanaf de volgende dia naar terug, dan staat hij nog gescrold waar je was gebleven. Een smalle balk aan de rechterrand (of de onderrand, bij een dia die opzij scrolt) laat zien hoe ver je bent.

**Fragmenten** verschijnen met de toetsen een voor een, net als op elke dia. Een fragment dat buiten beeld verschijnt, wordt in beeld gescrold.

**Tekenen op de dia** tijdens het presenteren zet de inkt op het canvas, zodat die meescrolt met wat je hebt gemarkeerd. Met de pen actief scrolt het muiswiel de dia nog steeds, en zodra je met een stylus hebt getekend, scrolt ook een vinger die je in de scrollrichting van de dia sleept de dia.

Gedeelde links, de live viewer en geëxporteerde HTML-bestanden scrollen op dezelfde manier. In een livesessie scrolt elke kijker zelf; jouw scrollpositie wordt niet naar hen gestuurd.

## Exporteren

- **PDF** geeft een pagina per scherm, met alle fragmenten van de dia zichtbaar, vastgezette elementen op elke pagina en hetzelfde paginanummer op elke pagina.
- **PowerPoint** geeft op dezelfde manier een dia per scherm, met de sprekersnotities bij de eerste.
