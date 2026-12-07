---
source: 2d797229a185
---

# Video en audio

## Video

### Via een URL

1. Open **Invoegen** in de werkbalk en klik onder **Media** op **Video via URL…** (of op **Video uploaden…** voor een bestand).
2. Plak een video-URL (MP4, WebM of Ogg).
3. Het video-element verschijnt op de dia, met afspeelknoppen.

### Door te uploaden

1. Klik op de uploadpijl naast de knop Video.
2. Kies een videobestand op je computer.
3. Het bestand wordt naar de server geüpload en in de dia ingesloten.

### Video-eigenschappen

Selecteer het video-element om het in het rechterpaneel in te stellen:

- **Bediening**: afspeelknoppen tonen/verbergen
- **Automatisch afspelen**: afspelen zodra de dia actief wordt
- **Herhalen**: opnieuw beginnen als de video afgelopen is
- **Gedempt**: beginnen zonder geluid (in de meeste browsers vereist voor automatisch afspelen)
- **Objectpassing**: `contain` of `cover`
- **Poster**: een miniatuur die getoond wordt voordat het afspelen begint

::: tip
Wil je dat automatisch afspelen in de meeste browsers werkt, zet dan ook **Gedempt** aan. Browsers blokkeren automatisch afspelen met geluid om ongewenst geluid te voorkomen.
:::

## Audio

1. Open **Invoegen** in de werkbalk en klik onder **Media** op **Audio uploaden…**.
2. Voer de URL van een audiobestand in of upload een bestand.
3. Er verschijnt een audiospeler op de dia.

Audio-elementen hebben dezelfde opties als video: bediening, automatisch afspelen, herhalen en gedempt.

## 3D-modellen

Toon een onderdeel of een samenstelling die jij en je publiek kunnen ronddraaien.

1. Open **Invoegen** in de werkbalk en kies onder **Media** voor **3D-model…**.
2. Kies een **STL**- of **GLB**-bestand. De meeste CAD-programma's kunnen een van deze formaten exporteren (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. Het model verschijnt op de dia, passend in beeld.

Sleep om het te draaien, scrol om in en uit te zoomen en sleep met de rechtermuisknop om het te verschuiven. Dit werkt tijdens het presenteren, en in de editor zodra het model geselecteerd is.

### Modeleigenschappen

Selecteer het model om het in het rechterpaneel in te stellen:

- **Weergave**: de hoek van waaruit het begint (isometrisch, voor, boven of rechts)
- **As omhoog**: welke kant boven is. **Auto** gebruikt Z voor STL-bestanden, de gebruikelijke keuze in CAD, en Y voor GLB-bestanden, zoals glTF het definieert. Verander dit als het model op zijn kant ligt.
- **Kleur (STL)**: de kleur van een STL-bestand dat zelf geen kleur heeft. GLB-bestanden houden hun eigen materialen.
- **Achtergrond**: standaard transparant, zodat de dia erdoorheen zichtbaar is
- **Vanzelf draaien**: draait langzaam en pauzeert terwijl iemand het versleept
- **Randen tonen**: tekent scherpe randen, zoals CAD-programma's dat doen
- **STL-/GLB-bestand vervangen**: zet er een nieuwe export in en behoud de instellingen

::: tip
Exporteer GLB-bestanden zonder Draco- of meshopt-compressie; die kan de viewer nog niet lezen. Heb je STEP- of IGES-bestanden, exporteer dan eerst een STL of GLB vanuit je CAD-programma.
:::
