---
source: f638497da314
---

# Gantt-diagrammen

Teken een planning met een paar regels tekst: taken als balken op een tijdas, gegroepeerd in secties, met mijlpalen, pijlen van elke taak naar de taken die erop wachten, voortgang en een lijn voor vandaag. Je schrijft het in de gantt-syntaxis van [Mermaid](https://mermaid.js.org/syntax/gantt.html), dus een diagram uit een README of je aantekeningen kun je zo plakken. Tijdens het presenteren kan het diagram taak voor taak of sectie voor sectie verschijnen.

## Een diagram maken

1. Open **Grafieken** in de werkbalk en klik op **Gantt-diagram**.
2. De editor opent met een jaar aan waarnemingen: een aanvraag, twee waarneemrondes, de analyse en een artikel. Bewerk de tekst links of kies een ander diagram via **Beginnen met…**: een driejarige subsidie in maanden, een promotietraject, een softwarerelease, de fasen van een ruimtemissie of een semester per week.
3. Klik op **Invoegen**.

Het diagram wordt bijgewerkt terwijl je typt. Als een regel niet te lezen is, zie je in het vak onder de tekst welke regel en waarom.

Om het later te wijzigen dubbelklik je op het diagram, of selecteer je het en klik je op **Gantt-diagram bewerken…** in het rechterpaneel.

## Taken schrijven

Eén taak per regel: de naam, een dubbele punt en dan wanneer de taak plaatsvindt:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

Na de dubbele punt volgen, in deze volgorde:

- **Tags**, als je die gebruikt: `done` (lichter getekend), `active` (met omlijning), `crit` (rood, voor het kritieke pad), `milestone` (een ruit).
- **Een id**, als andere taken naar deze taak verwijzen.
- **Een begin**: een datum, `after id` (de taak begint als die taak eindigt; geef meerdere id's op om op de laatste ervan te wachten) of niets, zodat de taak begint als de taak erboven eindigt.
- **Een einde**: een datum, een duur (`3d`, `2w`, `4mo`, `1y`) of `until id` (de taak eindigt als die taak begint).
- **Voortgang**, als je wilt: `40%` aan het eind vult dat deel van de balk.

| Je schrijft | Je krijgt |
|---|---|
| `Task : 2027-01-04, 3w` | Begint op 4 januari, duurt drie weken |
| `Task : a1, 2027-01-04, 2027-02-01` | Met de naam a1, van 4 januari tot 1 februari |
| `Task : after a1, 2w` | Twee weken, vanaf het einde van a1, met een pijl vanaf a1 |
| `Task : 2w` | Twee weken, vanaf het einde van de taak erboven |
| `Launch : milestone, after a1, 0d` | Een ruit waar a1 eindigt |

Net als in Mermaid is een einde dat een datum is de eerste dag *na* de taak: `2027-01-04, 2027-01-06` is twee dagen. Zet `inclusiveEndDates` op een eigen regel om de laatste dag mee te tellen.

De naam van een taak mag een dubbele punt bevatten (`Phase A: concept :a, 2024-01-01, 18mo`); de laatste dubbele punt op de regel begint de timing.

### Andere regels

- `title Text` zet een titel boven het diagram.
- `section Name` begint een sectie. Elke sectie krijgt een kleur en een kopregel.
- `dateFormat` geeft aan hoe datums geschreven zijn: `YYYY-MM-DD` (de standaard), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM` enzovoort. `2027-01-04` wordt altijd begrepen.
- `today 2027-03-15` tekent een gestreepte lijn met het label Vandaag; `marker 2027-06-01 Proposal due` tekent er een met jouw label. Maximaal 12.
- De regel `gantt` van Mermaid, `axisFormat`, `excludes` en dergelijke worden overgeslagen, zodat geplakte diagrammen gewoon werken.

### Maanden, kwartalen en jaren zonder datums

Subsidieaanvragen en cursusplanningen rekenen in maanden of weken, niet in datums. Schrijf `dateFormat number` en geef elke taak een begin en een lengte in eenheden, geteld vanaf 0:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` geeft de as een label, en `group 12 Year` voegt erboven een rij toe die de maanden bundelt in Year 1, Year 2 enzovoort. De as nummert de eenheden vanaf 1, dus een taak op `0, 9` beslaat maand 1 tot en met 9.

## Uiterlijk

- **Kleuren**: voor een donkere of een lichte dia. Een nieuw diagram past bij de dia waarop het staat.
- **Taaknamen**: in een kolom aan de linkerkant, of op de balken (in een balk als de naam past, anders er direct achter), wat meer ruimte laat voor de tijd.
- **Pijlen**: van elke taak naar de taken die `after` die taak beginnen. Vink uit om ze te verbergen.

De as kiest zelf een schaal op basis van de looptijd van het diagram: dagen onder maanden, weken onder maanden, maanden onder jaren, kwartalen onder jaren, of jaren.

## Stap voor stap tonen

Kies onder **Stappen** in de editor **Per taak** of **Per sectie**. Bij elke klik groeit dan de balk van de volgende taak (of de volgende sectie) vanaf het begin, in de volgorde waarin ze geschreven zijn. Pijlen verschijnen samen met de latere van de twee taken die ze verbinden. Markeringen zijn vanaf het begin zichtbaar. **Eerdere stappen vervagen** dimt wat al getoond is.

Klik op **Voorbeeld van de opbouw** om er doorheen te stappen zoals bij de gepresenteerde dia (→ en ←). Met **Eerste stap bij diastap**, in het rechterpaneel, plaats je de stappen tussen de andere animaties van de dia.

Het canvas toont altijd alle taken. In een pdf krijgt elke stap een eigen pagina.

## Exporteren

- **Mermaid kopiëren**, in het rechterpaneel of de editor, kopieert het diagram als Mermaid-blok voor GitHub, GitLab of Obsidian. Wat Mermaid niet leest, blijft weg: markeringen, voortgang, `units` en `group`. Een diagram in eenvoudige eenheden (`dateFormat number`) wordt in Mermaid niet getekend.
- **SVG**, in de editor, kopieert de tekening als de tekst van een SVG-bestand.
- Bij export naar **PowerPoint (.pptx)** komt het diagram als afbeelding op de dia.
