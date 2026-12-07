---
source: f59558649e51
---

# Bolfuncties

Zet bolfuncties Yₗᵐ, en sommen ervan, op een dia: als lobben, als gekleurde bol, als trillend oppervlak, als hemelkaart of als volledige tabel van ℓ en m. Sleep er een om hem tijdens het presenteren te draaien, laat hem ronddraaien of als golf bewegen, en loop door afbeeldingen die vloeiend in elkaar overgaan.

## Toevoegen

Open **Diagrammen** in de werkbalk en klik op **Bolfuncties**. Er komt een complexe Y₂¹ op de dia, getekend als lobben die op fase zijn gekleurd, in kleuren die bij de achtergrond van de dia passen. Al het andere stel je in het rechterpaneel in. **Beginnen met** biedt kant-en-klare afbeeldingen: de vijf d-orbitalen als stappen, de reële en complexe tabellen tot ℓ = 3, knooplijnen op een bol, een trillende ster, een sp³-hybride die term voor term wordt opgebouwd, een poolkap waarvan de bandlimiet stap voor stap wordt verhoogd, en een willekeurige hemelkaart.

Als het element geselecteerd is, **sleep je het op het canvas om het te draaien**, waarbij de z-as rechtop blijft. **Deze weergave behouden** slaat die hoek op als beginhoek; **Weergave herstellen** gaat terug naar de standaard. Om het element te verplaatsen, sleep je het voordat je het selecteert, of gebruik je de pijltoetsen.

## De functie

| Functie | Wat het is |
|---|---|
| **Eén** | Eén bolfunctie: kies ℓ en m, en de **Soort**. **Complex** is Yₗᵐ; **Reëel** geeft de reële bolfuncties die chemici als orbitalen tekenen, met de namen s, p_x, d_xy, f_xyz… tot ℓ = 3. |
| **Som** | Een som die je typt, zoals `(s + p_x + p_y + p_z)/2` of `Y(2,1) - i Y(2,-1)`. |
| **Kap** | Een schijf op de bol (1 binnen, 0 buiten) bij (θ₀, φ₀) met straal α, beperkt tot ℓ ≤ ℓmax. De rand vertoont rimpelingen (het Gibbs-verschijnsel), fijner naarmate ℓmax groter wordt. |
| **Willekeurige hemel** | Een willekeurig veld met vermogensspectrum Cℓ ∝ ℓ⁻ⁿ tot ℓmax, zoals een kaart van de kosmische achtergrondstraling. **Nieuwe trekking** kiest een andere. Een hogere ℓmax voegt detail toe zonder de grote structuren te verschuiven. |

In een getypte som:

- `Y(2,1)` is complex of reëel, afhankelijk van de schakelaar **Soort**; `Y_2^1` en `Y_{2}^{-1}` zijn altijd complex; `Y_{2,-1}` is altijd reëel.
- Orbitaalnamen zijn reëel: `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (of `d_{z^2}`), `d_xz`, `d_x2-y2`, en de f-orbitalen zoals `f_xyz` en `f_z3`.
- Coëfficiënten kunnen decimalen, breuken, `i`, `sqrt(2)` en `pi` zijn, en kunnen een haakjesuitdrukking vermenigvuldigen: `(s + p_z)/sqrt(2)`.

De regel onder het invoervak laat zien hoe de som is gelezen. Een product van twee bolfuncties is niet toegestaan, omdat dat zonder Clebsch-Gordancoëfficiënten geen som van bolfuncties is, en een los getal ook niet.

## Weergeven

**Tonen** bepaalt wat er wordt getekend: de waarde **f** zelf (met teken als die reëel is, op fase gekleurd als die complex is), het reële of imaginaire deel, |f| of |f|².

| Weergave | Wat er wordt getekend |
|---|---|
| **Lobben** | r = \|f(θ, φ)\|, de afbeelding uit het leerboek, gekleurd op teken, of op fase als f complex is. |
| **Bol** | De eenheidsbol, gekleurd door f, met de knooplijnen. |
| **Vorm** | r = 1 + εf: een trillende ster, druppel of atoomkern. **Amplitude** stelt ε in. |
| **Kaart** | Een kaart in Mollweide- of plate-carréeprojectie. Vink **Lengtegraad neemt naar links toe** aan voor een hemelkaart. |
| **Tabel** | Alle bolfuncties tot ℓ = 1 tot 5, één rij per ℓ, als lobben of bollen. |

De kleuren hangen af van het soort waarde. Reële waarden zijn oranje waar ze positief zijn en blauw waar ze negatief zijn, met grijs ertussen in de weergaven bol, vorm en kaart, zodat de knopen als nul te herkennen zijn. Complexe waarden worden op fase gekleurd op een kleurencirkel, beginnend bij hetzelfde oranje bij fase 0 en uitkomend bij blauw bij π; op de bol en de kaart worden de kleuren donkerder naar |f| = 0. De **Kleurlegenda** in de hoek laat zien welk schema wordt gebruikt.

**Beweging** laat hem **Draaien** om de z-as, of als **Golf** bewegen, vermenigvuldigd met e^(−iωt): een complexe Yₗᵐ loopt rond de as, een reële staat stil op zijn plek. Als verminderde beweging in de systeeminstellingen aanstaat, blijft hij stil.

**Label** zet de naam linksboven, of de naam met de exacte formule. **Knooplijnen**, **Assen** en **Kleurlegenda** kun je uitzetten.

## De formule

Onder de instellingen toont het paneel de exacte gesloten vorm van één bolfunctie volgens de huidige conventies, zoals

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Een reële bolfunctie krijgt ook de cartesische vorm, zoals d_xy = ½ √(15/π) xy/r², en het aantal knopen. **TeX kopiëren** kopieert de formule. **Python kopiëren** kopieert een script dat dezelfde afbeelding tekent met NumPy, SciPy en Matplotlib.

## Conventies

θ is de poolhoek vanaf +z en φ het azimut vanaf +x, zoals in natuurkundeboeken en in `sph_harm_y` van SciPy. Onder **Conventies**:

- **Condon-Shortleyfase** (standaard aan) is de factor (−1)ᵐ op Yₗᵐ voor m > 0. Zet hem uit om Yₗ⁻ᵐ de complex geconjugeerde van Yₗᵐ te maken, zoals in de geodesie en sommige scheikundeboeken.
- **Normering**: orthonormaal (∫|Y|² dΩ = 1, zoals in de kwantummechanica), 4π (geodesie), Schmidt-semigenormeerd (4π/(2ℓ + 1), geomagnetisme) of ongenormeerd (Pₗᵐ(cos θ) e^(imφ)).

Reële bolfuncties zijn √2 (−1)ᵐ Re Yₗᵐ voor m > 0 en √2 (−1)ᵐ Im Yₗ^|m| voor m < 0, zodat de positieve lob van p_x op +x ligt, welke faseconventie je ook gebruikt. Eén bolfunctie wordt altijd passend geschaald getekend; de conventies veranderen de formule en de gewichten van de termen in een som.

## Stappen

Elke stap is een volledige afbeelding: de functie, de weergave, wat er wordt getoond, de beweging en de hoek, met een bijschrift eronder. Met de strook met stappen in het paneel kies je welke stap de instellingen bewerken, en het canvas toont die stap.

- **Stap toevoegen** zet er een kopie van de huidige afbeelding achter, om aan te passen. Met **↑** en **↓** verander je de volgorde van de stappen, en **Verwijderen** verwijdert er een.
- **Opbouwen** maakt een hele reeks vanuit de huidige afbeelding: elke m bij de bijbehorende ℓ; ℓ = 0, 1, … tot de eigen ℓ; bandlimieten 1, 2, 4, … voor een kap of hemel; of een som term voor term, genormeerd terwijl hij groeit.
- **Eerste stap bij diastap** plaatst de stappen tussen de andere animaties van de dia.

Bij het overgaan naar een stap vervormt de afbeelding vloeiend naar de volgende. Tussen een kaart en een 3D-weergave, of van en naar een tabel, wordt er in plaats daarvan overgevloeid.

## Afdrukken en exporteren

- **PDF**: de afbeelding zoals die opent en bij elke stap, stilstaand, met twee keer de schermresolutie.
- **Offline HTML**: werkt zoals bij het presenteren, zonder internet.
- **PowerPoint (.pptx)**: een afbeelding zoals die opent, met de naam als gewone tekst.

Het element wordt getekend met WebGL 2, dat huidige browsers ondersteunen. Waar dat is uitgeschakeld, meldt het element dat. Slepen draait het element, dus het kan geen eigen klikactie hebben; de klik- of hoveractie van een ander element kan het nog wel tonen of verbergen.
