---
source: b8f9eacce0b4
---

# Vrijlichaamsdiagrammen

Teken een voorwerp en de krachten die erop werken: een blok op een vloer of een helling, een bord aan twee touwen, een bal die door de lucht valt. Laat de krachten die je niet kent open als onbekenden; het diagram berekent ze met de tweede wet van Newton, zodat de pijlen de juiste lengte krijgen. Bouw het diagram tijdens je presentatie kracht voor kracht op en kopieer het als TikZ naar een artikel.

## Een diagram maken

1. Open **Diagrammen** in de werkbalk en klik op **Vrijlichaamsdiagram**.
2. De editor opent met een blok in rust op een helling. Pas het aan, kies een ander diagram via **Beginnen met…** of kies **Leeg**.
3. Klik op **Invoegen**.

Om het later te wijzigen, dubbelklik je op het diagram of selecteer je het en klik je op **Vrijlichaamsdiagram bewerken…** in het rechterpaneel.

## Krachten toevoegen

In de linkerkolom staan de soorten krachten. Klik op een kracht of druk op de bijbehorende toets om hem in zijn gebruikelijke richting toe te voegen:

| Kracht | Toets | Begint | Grootte |
|---|---|---|---|
| Zwaartekracht | `W` | recht omlaag | *mg*, uit de massa van het voorwerp |
| Normaalkracht | `N` | loodrecht van het oppervlak af | berekend |
| Wrijving | `F` | omhoog langs de helling, of terug langs de vloer | berekend in rust, μ maal de normaalkracht bij glijden |
| Spankracht | `T` | langs het touw | gegeven |
| Uitgeoefende kracht | `A` | naar rechts | gegeven |
| Luchtweerstand | `D` | omhoog | gegeven |
| Veerkracht | `S` | terug langs het oppervlak | gegeven |
| Overig | `O` | onder 45° | gegeven |

Je kunt ook vanaf het voorwerp slepen om een uitgeoefende kracht onder elke hoek te tekenen.

Sleep de pijl van een kracht om hem te draaien. Is de grootte gegeven, dan stel je die met het slepen ook in. Hoeken springen naar veelvouden van 5° en naar horizontaal, verticaal, langs het oppervlak en loodrecht erop. Houd `Alt` ingedrukt om vrij te draaien. Selecteer een kracht om hem in het rechterpaneel precies in te stellen:

- **Label**: TeX, met knoppen voor de gebruikelijke namen.
- **Grootte**: **Gegeven** in newton, **Berekend**, **Uit de massa** (zwaartekracht) of **μ × de normaalkracht** (wrijving).
- **Richting**: een hoek ten opzichte van de horizontaal of van het oppervlak. De normaalkracht staat onder 90° op het oppervlak en de wrijving ligt erlangs, dus beide volgen een helling als je die kantelt.
- **Componenten tonen** langs de assen van het diagram, als gestippelde pijlen met eigen labels, zoals *mg* sin θ.
- **Hoek markeren** ten opzichte van de horizontaal, de verticaal, het oppervlak of de normaal.
- **Touw tekenen**, voor spankrachten en trekkrachten.
- **Kleur** en de **stap** waarin de kracht verschijnt.

## Het voorwerp, de omgeving en de beweging

Als er geen kracht geselecteerd is, stel je in het rechterpaneel het volgende in:

- **Voorwerp**: een blok, een bal of een punt, met een label en een massa.
- **Omgeving**: geen, een vloer, een helling (met een schuifregelaar voor de hoek), een wand of een plafond. Een strikt vrijlichaamsdiagram toont alleen het voorwerp, dus **Omgeving tekenen** kan uit.
- **Beweging**:
  - **In rust of eenparig**: de berekende krachten krijgen de waarden die de rest in evenwicht houden, zodat Σ*F* = 0.
  - **Glijdend langs het oppervlak**: ook de versnelling langs het oppervlak wordt berekend.
  - **Vrij**: er wordt niets berekend, en *a* = Σ*F* / *m*.
- **Tekenen**: of krachten vanuit het midden beginnen (gebruikelijk in de inleidende natuurkunde) of op hun aangrijpingspunt, de assen (waterpas of langs het oppervlak), de schaal in newton per centimeter pijl, waarden in de labels en de nettokracht.

Bovenaan het paneel zie je altijd wat de krachten samen opleveren: elke grootte en waar die vandaan komt, Σ*F*, *a* en alles wat aandacht nodig heeft.

## De onbekenden berekenen

Er kunnen maximaal twee krachten worden berekend, of bij glijden één kracht en de versnelling. Bijvoorbeeld:

- Een blok in rust op een helling: de normaalkracht en de statische wrijving.
- Een blok dat met kinetische wrijving omlaag glijdt: de normaalkracht en hoe snel het versnelt.
- Een bord aan twee touwen: beide spankrachten.

Komt een uitkomst negatief uit, dan wordt de pijl getekend in de richting waarin hij echt wijst, en het paneel legt uit wat dat betekent. Negatieve wrijving wijst de andere kant op. Een negatieve normaalkracht betekent dat het voorwerp los zou komen van het oppervlak, en een negatieve spankracht betekent dat een touw zou moeten duwen. Meer dan twee onbekenden, of twee langs dezelfde lijn, kunnen niet worden berekend; het paneel meldt dat dan.

## Presenteren

Geef krachten stappen om het diagram op te bouwen terwijl je vertelt. Elke kracht wordt getekend vanaf zijn aangrijpingspunt, daarna verschijnen het label, de componenten en de hoekmarkering. De nettokracht kan een eigen stap krijgen, meestal de laatste. Stappen kunnen bijschriften hebben; die schrijf je in het onderdeel **Stappen** terwijl er geen kracht geselecteerd is. **Eerdere stappen dimmen** laat wat eerder kwam vervagen. Met **Opbouw bekijken** loop je de stappen in de editor door.

De nettokracht wordt gestippeld naast het diagram getekend, zodat hij niet over de krachten heen ligt die hij optelt.

Een pdf heeft een pagina per stap. Bij export naar PowerPoint wordt het diagram als afbeelding opgenomen.

## TikZ

**TikZ kopiëren** (in de editor of het rechterpaneel) kopieert het diagram als gewone TikZ. Daarvoor is `\usetikzlibrary{arrows.meta, patterns}` nodig. Elke kracht is een pijl in poolvorm vanaf zijn aangrijpingspunt, zoals `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, zodat je de hoek en lengte gemakkelijk met de hand kunt aanpassen.
