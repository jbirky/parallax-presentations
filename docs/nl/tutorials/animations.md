---
source: 64c951c08098
---

# Animaties en fragmenten

## Entreeanimaties

Laat elementen met een animatie verschijnen zodra een dia actief wordt.

1. Selecteer een element.
2. Open in het infovenster rechts het tabblad **Animeren** en zoek **Entreeanimatie, bij het openen van de dia**.
3. Kies een voorinstelling:

| Animatie | Beschrijving |
|-----------|-------------|
| Fade In | Eenvoudige overgang in dekking |
| Fade Up/Down/Left/Right | Overgang in dekking + verschuiving in een richting |
| Zoom In / Zoom Out | Schalen vanaf kleiner/groter |
| Slide Up/Down/Left/Right | Volledig inschuiven van buiten beeld |
| Flip X / Flip Y | Omdraaien met 3D-rotatie |

4. Stel **Duur** (ms) en **Vertraging** (ms) in.

### Voorbeeldresultaat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Animatietijdlijn

Voor nauwkeurige controle over de volgorde van animaties:

1. Kies **Beeld › Animatietijdlijn**.
2. Onderaan opent een tijdlijnpaneel met alle geanimeerde elementen.
3. Sleep elementen om hun volgorde te wijzigen.
4. Pas de vertragingen aan om de elementen na elkaar te laten verschijnen.

## Fragmenten

Met fragmenten laat je elementen stap voor stap verschijnen binnen één dia (verder met de pijltoetsen of door te klikken).

1. Selecteer een element.
2. Vink op het tabblad **Animeren** van het infovenster **Verschijnen bij klikken** aan (een reveal.js-fragment).
3. Kies de fragmentanimatie: fade-in, fade-up, highlight enz.
4. Stel de **fragmentindex** in om de volgorde te bepalen (lagere nummers verschijnen eerst).

In de presentatiemodus toont elke klik of druk op een pijltoets eerst het volgende fragment, voordat je naar de volgende dia gaat.

::: tip
Combineer fragmenten met entreeanimaties voor het meeste effect: het fragment bepaalt *wanneer* het element verschijnt, de entreeanimatie bepaalt *hoe* het verschijnt.
:::
