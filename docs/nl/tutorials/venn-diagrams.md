---
source: 0e24c3522496
---

# Venndiagrammen

Typ een verzamelingsuitdrukking, zoals `A \cap (B \cup C)`, en de gebieden die ze aanduidt worden ingekleurd. Of klik op gebieden, en de uitdrukking wordt in de eenvoudigste vorm voor je geschreven. Bouw de inkleuring tijdens je presentatie op, één bewerking tegelijk, controleer een identiteit zoals de wet van De Morgan met beide kanten naast elkaar getekend, vul de aantallen uit een redactiesom in, en kopieer het diagram als TikZ naar een artikel.

## Er een maken

1. Open **Diagrammen** in de werkbalk en klik op **Venndiagram**.
2. De editor opent met *A* ∩ (*B* ∪ *C*), opgebouwd in vier stappen. Typ eroverheen, kies een ander diagram via **Beginnen met…**, of kies **Leeg**.
3. Klik op **Invoegen**.

Om het later te wijzigen, dubbelklik je op het diagram, of selecteer je het en klik je op **Venndiagram bewerken…** in het rechterpaneel.

## Uitdrukkingen schrijven

Typ in het vak **Inkleuren** bovenaan. TeX uit een artikel, de symbolen op het toetsenblok links en gewone toetsenbordtekens werken allemaal:

| Bewerking | Ziet eruit als | Typ een van |
|---|---|---|
| Vereniging | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Doorsnede | *A* ∩ *B* | `\cap` `∩` `&` `and`, of `AB` naast elkaar |
| Verschil | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Symmetrisch verschil | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Complement | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Universum | *U*, Ω, *S*, ξ | het label van het universum, `U`, `\Omega`, `\xi` of `\mathcal{E}` |
| Lege verzameling | ∅ | `\varnothing` `\emptyset` `∅` |

Een complement wordt eerst gelezen, dan doorsnede, en daarna vereniging, verschil en symmetrisch verschil van links naar rechts. Als die volgorde de doorslag gaf, laat de regel onder het vak met haakjes zien hoe het gelezen is: `A \cup B \setminus C` wordt gelezen als (*A* ∪ *B*) ∖ *C*.

Als de uitdrukking niet te lezen is, staat in de regel onder het vak waarom, en wordt aangegeven waar. Het diagram houdt zijn laatste inkleuring totdat de uitdrukking weer te lezen is.

In uitdrukkingen wordt elke verzameling aangeduid met één letter. Het label op het diagram kan van alles zijn, zoals `\text{French}`, op het tabblad **Stijl**.

## Verzamelingen en indelingen

In de linkerkolom stel je in hoeveel verzamelingen er zijn, van één tot vier, en hoe ze zijn ingedeeld. Twee verzamelingen kunnen overlappen, de een binnen de ander liggen of los van elkaar staan, en drie kunnen overlappen, op een rij staan of in elkaar liggen. Vier verzamelingen worden als ellipsen getekend, omdat vier cirkels niet alle 16 gebieden kunnen vormen.

Sleep de omtrek van een verzameling om die te verplaatsen, en houd `Shift` ingedrukt om de grootte te wijzigen. Een gebied waarvoor de indeling geen ruimte heeft, wordt niet getekend, en het paneel meldt dat als de uitdrukking het inkleurt.

## Op gebieden klikken

Klik op een gebied om het in te kleuren of de inkleuring te wissen. De uitdrukking wordt herschreven als de eenvoudigste die aanduidt wat er ingekleurd is, in de notatie waarin je haar typte. Met **Ongedaan maken** krijg je terug wat je had geschreven.

Op het tabblad **Gebieden** staat elk gebied, met nummer (I tot en met VIII voor drie verzamelingen, in de gebruikelijke volgorde uit studieboeken), met naam, zoals *A* ∩ *B*′ ∩ *C*′, en in woorden, zoals *alleen A*. Klik op een rij om het gebied in te kleuren. **Gebieden labelen** zet de nummers of namen op het diagram.

## Stap voor stap opbouwen

Op het tabblad **Stappen** maakt **Opbouwen** stappen op basis van de uitdrukking. Voor elke bewerking, van binnen naar buiten, arceert één stap de twee kanten in verschillende richtingen, en kleurt de volgende stap het resultaat in. Elke stap krijgt een bijschrift dat uitlegt wat de bewerking betekent. **Eén stap per kant** slaat de bewerkingen over.

De stappen zijn lagen die je kunt bewerken. Elke laag is een uitdrukking met een stijl (effen, lijnen in vier richtingen, stippen of een omtrek), een kleur, de stap waarop ze verschijnt en de stap waarna ze komt. **Laag toevoegen** voegt er een toe aan het eind, bijvoorbeeld om aan het einde van de opbouw één gebied te omlijnen. In bijschriften kun je `$…$` gebruiken voor formules.

## Twee kanten vergelijken

Een uitdrukking met `=`, `\neq`, `\subseteq` of `\supseteq` tekent beide kanten naast elkaar, met de relatie ertussen en eronder een oordeel: of ze klopt, en zo niet, welke gebieden het verschil maken. Klik in een van beide diagrammen op een gebied om die kant te wijzigen.

Een indeling die een gebied weglaat, telt het als leeg. Met *A* binnen *B* getekend klopt *A* ∩ *B* = *A* dus, en het paneel meldt dat het klopt vanwege de indeling.

## Getallen in de gebieden

Kies op het tabblad **Getallen** wat er in de gebieden komt:

- **Aantallen**: schrijf gegevens, één per regel, zoals `|U| = 40`, `|F \cap S| = 7` of `n(F) = 22`. Het aantal in elk gebied wordt daaruit berekend. Gebieden die de gegevens niet vastleggen, tonen een vraagteken. Het totaal van de ingekleurde verzameling kan toch vastliggen: uit `|F| = 22`, `|S| = 18` en `|F \cap S| = 7` volgt |*F* ∪ *S*| = 33, zonder |*U*|.
- **Kans**: hetzelfde, met gegevens zoals `P(A) = 0.3`, `P(A \cap B) = 1/10` of `P(A | B) = 0.5`, waarbij de gebieden samen 1 zijn.
- **Elementen**: geef de elementen van elke verzameling op, gescheiden door komma's (bereiken zoals `1..12` werken ook), en elk element wordt in zijn gebied gezet.

Het paneel noemt elk gegeven dat het niet kan lezen of dat in tegenspraak is met de gegevens erboven, en elk aantal dat negatief of niet geheel uitkomt.

**Onthullen** toont de getallen allemaal tegelijk of van binnen naar buiten, één stap per ring: eerst het midden, dan de gebieden in twee verzamelingen, dan in één, dan daarbuiten. Dat is de volgorde waarin je zulke opgaven oplost.

## Presenteren

Elke laag, elk getal en elk bijschrift verschijnt bij zijn stap en vervaagt in beeld. **Eerdere stappen dimmen** vervaagt wat ervoor kwam. **Opbouw bekijken** loopt de stappen door in de editor. Met **Eerste stap bij diastap** kun je de stappen van het diagram later in de dia laten beginnen.

Het canvas toont de laatste stap. Een pdf heeft een pagina voor elke stap. Bij export naar PowerPoint wordt het diagram als afbeelding opgenomen, met de arcering als lijnen getekend.

## TikZ

**TikZ kopiëren** (in de editor of het rechterpaneel) kopieert het diagram als gewone TikZ. Elke verzameling is een padmacro, zoals `\setA`, en elk ingekleurd stuk is een scope met `\clip`s. Buiten een verzameling is het universum en de verzameling samen geknipt met de even-oneven-regel. Voor arcering is `\usetikzlibrary{patterns}` nodig. Vink in de editor **Beamer-stappen** aan om elke stap voor Beamer in `\only<…>` te zetten. **Uitdrukking kopiëren** kopieert de uitdrukking als TeX.
