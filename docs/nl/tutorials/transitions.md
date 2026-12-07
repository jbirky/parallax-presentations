---
source: 4980981207e9
---

# Overgangen

Bepaal hoe dia's wisselen tijdens je presentatie.

## Ingebouwde overgangen

Stel de overgang van de presentatie in via de presentatie-instellingen (de knop **Instellingen** rechtsboven) onder **Overgang**, en die van een afzonderlijke dia op het tabblad **Animeren** van de inspector (of via **Dia › Overgang…**):

| Overgang | Beschrijving |
|-----------|-------------|
| Geen | Directe wissel |
| Vervagen | Dia's vloeien in elkaar over |
| Schuiven | Dia's schuiven horizontaal |
| Convex | Convexe 3D-rotatie |
| Concaaf | Concave 3D-rotatie |
| Zoomen | In- en uitzoomen |

Je kunt ook een **overgang per dia** instellen op het tabblad **Animeren** van de inspector onder **Overgang**. Die gaat dan voor de algemene standaard.

## Differentiële rotatie

Een aangepaste, op natuurkunde geïnspireerde overgang waarbij horizontale banden met verschillende snelheden over het scherm schuiven: snel in het midden (de evenaar), langzaam aan de randen (de polen). Zo bootst de overgang na hoe sterren roteren.

1. Stel de overgang in op **Differentiële rotatie** (voor de hele presentatie of per dia).
2. Ga in de presentatiemodus naar de volgende dia om de schuifanimatie te starten.

### Zo werkt het

16 horizontale banden bedekken het scherm. Elke band schuift weg met een constante snelheid die evenredig is met cos²(breedtegraad). Dunne scheidingslijnen in Bauhaus-primaire kleuren (rood, blauw, geel) markeren de grenzen tussen de banden. Voor de langzaamste band duurt de animatie ongeveer 1,4 seconde.

### Voorbeeld

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Snelheid van de overgang

Stel voor elke overgang de snelheid in op het tabblad **Animeren** van de inspector:

- **Snel**: korte overgangen voor een hoog tempo
- **Standaard**: normale timing
- **Langzaam**: rustige, dramatische overgangen

## Automatisch animeren

Voor vloeiende overgangen tussen dia's:

1. Schakel op het tabblad **Animeren** van de inspector **Automatisch animeren** in voor de dia.
2. Dupliceer de dia en verplaats de elementen.
3. Elementen met dezelfde `data-id` (automatisch toegewezen) gaan vloeiend over in hun nieuwe positie, grootte en stijl.
