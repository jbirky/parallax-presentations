---
source: 69df1763a63a
---

# Tekst en typografie

Deze pagina behandelt de teksthulpmiddelen: tekstvakken invoegen en bewerken, opmaak, tekst in het vak laten passen, tekststijlen voor de hele presentatie, links, inline formules, tekstpaden en 3D-tekst.

## Een tekstvak invoegen

1. Klik op **Tekstvak** in de werkbalk (of kies **Invoegen › Tekstvak**).
2. Er verschijnt een tekstelement op de dia. Dubbelklik erop om te beginnen met typen.
3. Druk op `Escape` als je klaar bent met bewerken.

Je kunt ook één keer op een tekstvak klikken om het te selecteren en dan op `Enter` of `F2` drukken, of gewoon beginnen met typen, om het aan het einde van de tekst te bewerken.

## Tekst opmaken

Terwijl je een tekstvak bewerkt, toont de werkbalk de opmaakhulpmiddelen in plaats van de invoeghulpmiddelen; die komen terug als je op `Escape` drukt. Met geselecteerde tekst gebruik je de werkbalk voor:

- **Vet** / **Cursief** / **Onderstrepen**
- **Lettertype**: kies uit meer dan 30 ingebouwde lettertypen (Barlow, Inter, Playfair Display, Computer Modern enz.)
- **Tekengrootte**: typ een eigen grootte of kies er een uit de lijst
- **Tekstkleur**: klik op het kleurvlak om de kleurkiezer te openen
- **Uitlijning**: links, midden of rechts
- **Lijsten**: genummerd of ongenummerd
- **Meer**: doorhalen, inline code, codeblokken, citaten, afbeeldingen in de tekst, letterdikte en regelafstand

::: tip
Je kunt lettertypen, groottes en kleuren in hetzelfde tekstvak combineren door losse woorden te selecteren en er verschillende stijlen op toe te passen.
:::

### Toetsen voor opmaak

| Opmaak | Toetsen |
|---|---|
| Vet, cursief, onderstrepen | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Doorhalen, markeren | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Kop 1, 2, 3, normale tekst | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Links uitlijnen, centreren, rechts uitlijnen | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Opsommingslijst, genummerde lijst | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Inline code, codeblok, citaat | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Link | `Ctrl+K` |

Gebruik op een Mac `⌘` voor `Ctrl` en `⌥` voor `Alt`. In een lijst laat `Tab` een item inspringen en haalt `Shift+Tab` de inspringing weer weg. Je kunt deze toetsen wijzigen: zie [Sneltoetsen](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Een heel tekstvak opmaken

Klik één keer op een tekstvak om het te selecteren zonder het te bewerken. De werkbalk toont dan de opmaakhulpmiddelen, en wat je kiest geldt voor alle tekst erin: lettertype, grootte, vet, kleur, uitlijning, lijsten en de rest. `Ctrl+B`, `Ctrl+I` en `Ctrl+U` doen hetzelfde voor elk geselecteerd tekstvak. Klik op een leeg deel van de dia om de invoeghulpmiddelen terug te krijgen.

## Tekst in het vak laten passen

Op het tabblad **Opmaak** van de inspector stel je onder **Vak** in wat er gebeurt als de tekst langer is dan het vak:

- **Vaste grootte**: het vak en de tekst behouden hun grootte; wat niet past, wordt afgesneden.
- **Tekst verkleinen**: de tekst wordt kleiner tot hij past, zoals in PowerPoint en Google Slides. Tijdelijke aanduidingen in indelingen beginnen zo.
- **Vak vergroten**: het vak wordt hoger om de tekst te bevatten.

## Links

Selecteer tekst en klik op het **link**-pictogram in de werkbalk, of druk op `Ctrl+K`, om er een link naar een webpagina of een andere dia van te maken. Links naar webpagina's openen in een nieuw tabblad tijdens het presenteren.

## Tekststijlen voor de hele presentatie

Om de tekst op alle dia's tegelijk te wijzigen, open je **Thema** in de werkbalk (of **Dia › Tekststijlen…**) en kies je het tabblad **Tekst**. De dia ernaast toont elke wijziging meteen.

- **Groottes**: Kop 1 (sectiekoppen), Kop 2 (de diatitels in elke indeling), Kop 3 en de hoofdtekst, in pixels op de dia van 960 × 540. Koppen behouden hun grootte als je de hoofdtekst wijzigt. Met de pijl naast een grootte zet je die terug naar de standaardwaarde.
- **Lettertypen**: het lettertype van de hoofdtekst (dezelfde instelling als **Instellingen › Lettertype**) en een eigen lettertype voor koppen.
- **Dikte van koppen**: van Regular tot Black.

Tekst waaraan je in de werkbalk een eigen grootte of lettertype hebt gegeven, behoudt die. Tijdelijke aanduidingen voor titel en hoofdtekst verkleinen hun tekst nog steeds zodat die in het vak past. De stijlen gelden ook voor de gepresenteerde presentatie, gedeelde links en pdf-exports. **Groottes en koplettertype herstellen** zet alles terug naar de standaardwaarden: hoofdtekst van 42 px, met koppen van 105, 67 en 55 px.

## Inline formules

Je kunt LaTeX-formules rechtstreeks in lopende tekst invoegen. Gebruik voor losstaande vergelijkingen en TikZ-diagrammen een LaTeX-blok: zie [LaTeX en wiskunde](./using-latex.md).

1. Dubbelklik op een tekstvak om de bewerkingsmodus te openen.
2. Typ een LaTeX-expressie tussen dollartekens: `$E = mc^2$`
3. Druk op `Space` na de afsluitende `$`: de formule wordt inline weergegeven.
4. Klik op de weergegeven formule om die te bewerken. Er verschijnt een formule-editor in het rechterpaneel.

### Voorbeeldresultaat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Tekst langs een pad

Met een tekstpad plaats je tekst langs een gebogen lijn.

1. Open **Invoegen** in de werkbalk en klik onder **Tekst** op **Tekstpad**.
2. Er verschijnt een tekstpadelement met standaardtekst op een sinusgolf.
3. Dubbelklik om de tekst te bewerken.
4. Pas op het tabblad **Opmaak** van de inspector het **padtype** (golf, boog, cirkel) en de **amplitude** aan.

## 3D-tekst

3D-tekst zet tekst op een vlak dat je in 3D en in perspectief kunt kantelen, zoals een
bord dat naar het publiek is gedraaid. De tekst kan plat zijn of geëxtrudeerd: kopieën van
de tekst die erachter zijn gestapeld, elk iets verder naar achteren en iets donkerder. Het
blijft echte tekst, in elk lettertype van de presentatie, in één effen kleur, en ziet er
in de editor, tijdens het presenteren en in pdf's hetzelfde uit. Tijdens het presenteren
blijft de tekst precies zo gekanteld als jij hem hebt ingesteld.

1. Open **Invoegen** in de werkbalk en kies onder **Tekst** de optie **3D-tekst**. De tekst begint plat en
   licht gekanteld.
2. Typ je tekst bij **Tekstinhoud** in het rechterpaneel. Druk op Enter voor een
   nieuwe regel.
3. Dubbelklik op de tekst op de dia om hem te kantelen. De omtrek wordt cyaan en een
   label toont de hoeken. Sleep de tekst: links en rechts draait hem, omhoog en omlaag
   kantelt hem achterover of naar je toe. Druk op Esc of klik ergens anders als je
   klaar bent. Buiten deze modus verplaats je de tekst gewoon door te slepen.
4. Of stel de hoek in het paneel in: **Vooraanzicht**, **Links draaien**, **Rechts draaien**
   en **Achterover kantelen** zijn startpunten, en met de schuifregelaars **Draaien** en **Kantelen**
   stel je de hoek precies in. **Perspectief**: lagere waarden lijken dichterbij en
   dramatischer.
5. Kies **Plat** of **Geëxtrudeerd** onder **Stijl**. Geëxtrudeerde tekst heeft een
   **Diepte**, plus **Zijkanten** en **Zijkantschaduw** voor de kleur van de
   extrusie, die zichtbaar is aan de kant waar de tekst van je af is gedraaid.
6. Stel daaronder het lettertype, de grootte, de dikte, de afstand en de uitlijning in. Een
   **Slagschaduw** volgt de letters, niet het vak van het element.

Gebruik geëxtrudeerde tekst alleen voor koppen en korte zinnen. Elke pixel diepte (tot
60) is een extra kopie van de tekst, en dat loopt bij lange alinea's snel op.

Bij een export naar PowerPoint wordt 3D-tekst gewone rechtopstaande tekst. Geëxtrudeerde
tekst krijgt een harde schaduw in de kleur van de zijkanten, in de richting van de
extrusie.
