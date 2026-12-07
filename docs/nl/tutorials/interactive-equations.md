---
source: 0d7a159a7490
---

# Interactieve formules

Leg een formule stukje voor stukje uit. Markeer delen ervan als termen en geef elke term een kleur, een label en een korte uitleg. Tijdens het presenteren kleurt elke druk op → de volgende term, worden de andere gedimd en krijgt de term zijn label. Wie een gedeelde presentatie leest, kan naar een term wijzen om te zien wat die betekent.

## Er een maken

1. Open **Invoegen** in de werkbalk en klik onder **Wiskunde en code** op **Interactieve formule**.
2. Typ de LaTeX van de formule links in **Formule**. Met het symbolenpalet eronder voeg je symbolen in op de cursorpositie. Rechts wordt de formule getekend zoals hij op de dia komt.
3. Markeer de termen (zie hieronder) en klik daarna op **Invoegen**.

Wil je hem later wijzigen, dubbelklik dan op de formule of selecteer hem en klik in het rechterpaneel op **Formule bewerken…**.

## Termen markeren

Klik in de modus **Termen selecteren** op een deel van de getekende formule om het te selecteren:

- Klik op een symbool om het te selecteren. Klik nogmaals om meer eromheen te selecteren: eerst de teller waarin het staat, dan de hele breuk, enzovoort.
- Sleep van het ene symbool naar het andere om alles daartussen te selecteren.
- `Shift`-klik om de selectie uit te breiden.
- Als je tekst selecteert in het vak **Formule**, wordt hetzelfde deel van de tekening geselecteerd.

Is het gewenste deel omlijnd, klik dan op **Term maken** of druk op `Enter`. De term verschijnt in de lijst **Termen**, waar je hem het volgende geeft:

- een **kleur**: klik op het bolletje voor het palet, of op **+** voor een willekeurige kleur
- een **label**, zoals *Likelihood*
- een **uitleg**, een korte regel die bij het label wordt getoond

De volgorde van de lijst is de volgorde waarin de termen worden doorlopen; met de pijlen zet je een term eerder of later. De prullenbak verwijdert een term, maar laat de wiskunde ervan staan.

In de LaTeX wordt een term geschreven als `\term{name}{…}`, dus je kunt termen ook zelf typen:

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

Dezelfde naam kan op meer dan één plek worden gebruikt; die plekken krijgen dan samen een kleur. Een term kan ook andere termen bevatten.

## Labels

Kies onder **Labels** hoe termen worden gelabeld:

| Stijl | Wat je ziet |
|-------|---------------|
| Toelichting (standaard) | Een getint kader om de term, met een lijn naar een kaartje met het label en de uitleg |
| Accolade | Een accolade onder de term (erboven bij een teller) met het label en de uitleg |
| Zin | Een zin onder de formule waarvan de woordgroepen de kleuren hebben van de termen die ze beschrijven |

Typ bij **Zin** de zin, selecteer er enkele woorden in en klik onder **De geselecteerde woorden koppelen aan** op de term die ze beschrijven. Een gekoppelde woordgroep wordt geschreven als `[words](name)`.

Een term in de bovenste helft van de formule, zoals een teller, krijgt zijn label erboven, de rest eronder. Worden alle termen tegelijk gelabeld, dan schuiven labels die elkaar zouden overlappen opzij of naar een andere rij. Labels kunnen buiten het kader van het element uitsteken, dus laat er op de dia ruimte omheen; de stippellijn in het voorbeeld van de editor is de rand van het kader, en met **Kader** onder **Grootte** stel je die in.

## Presenteren

Kies onder **Presenteren** hoe termen worden getoond:

- **Eén term per stap kleuren**: elke druk op → (of op een presenter) kleurt de volgende term en geeft hem zijn label. Met ← ga je een stap terug.
- **Een term kleuren zolang de aanwijzer erop staat**: alle termen zijn gekleurd, en wie naar een term wijst (of erop tikt) ziet het label.
- **Beide**: stappen voor je presentatie, en aanwijzen voor wie de presentatie later leest.

Stappen tellen mee met de fragmenten van de dia. **Eerste term bij stap** bepaalt bij welke stap de eerste term wordt gekleurd: zet dit op 2 als er eerst één fragment moet verschijnen. **Afsluiten met een stap die alle termen kleurt** voegt een laatste stap toe die ze allemaal labelt, en **Eerdere termen licht gekleurd laten** laat de termen die je al hebt behandeld getint.

Klik in de editor op **Voorbeeld** om elke stap te zien zoals die eruit komt te zien.

Op het canvas toont de formule alle termen met label, zodat je ziet hoeveel ruimte de labels nodig hebben. In een PDF krijgt elke stap een eigen pagina, net als bij fragmenten.
