---
source: 74493ff7b9e5
---

# Versiegeschiedenis

**Geschiedenis** (naast Delen) bewaart versies van een presentatie waarnaar je kunt teruggaan, en laat zien wat er tussen een versie en nu is veranderd.

## Versies opslaan en terugzetten

1. Kies **Geschiedenis**.
2. Typ eventueel een naam voor de versie (dat hoeft niet) en klik op **Opslaan**.
3. Om naar een versie terug te gaan, klik je op **Terugzetten** ernaast.

Bij het terugzetten wordt de presentatie zoals die vlak daarvoor was bewaard als een versie met de naam **Voor het terugzetten**, zodat je ook een terugzetting ongedaan kunt maken.

## Controlepunten

Je hoeft geen versies op te slaan om terug te kunnen gaan. Terwijl je bewerkt, bewaart Parallax **controlepunten**: de presentatie zoals die was vóór je wijzigingen, maximaal één per 10 minuten zolang er iets verandert. Wijzigingen van medebewerkers, AI-agents en de desktop-app tellen ook mee. Elke presentatie bewaart de laatste 30 controlepunten, en die tellen niet mee voor het aantal versies dat je kunt opslaan. Tekenen op dia's tijdens het presenteren levert geen controlepunt op.

Om terug te gaan naar hoe de presentatie eerder was, open je **Geschiedenis**, zoek je het controlepunt van rond dat moment en klik je op **Vergelijken** om het te bekijken of op **Terugzetten** om ernaar terug te gaan.

Er wordt ook een versie opgeslagen vóór de eerste wijziging van een AI-agent na een tijdje, zodat je ook diens wijzigingen hier ongedaan kunt maken (zie [AI-medewerkers](./ai-collaborators.md)).

## Versies vergelijken

Vergelijk twee willekeurige versies om precies te zien wat er is veranderd: welke dia's zijn toegevoegd of verwijderd, en welke elementen zijn verplaatst, van grootte veranderd of een andere inhoud hebben gekregen.

## De vergelijking openen

Je kunt versies op twee manieren vergelijken:

### Vanuit momentopnamen

1. Open je presentatie in de editor.
2. Kies **Geschiedenis**.
3. Klik naast een opgeslagen momentopname op **Vergelijken**.
4. Het vergelijkingsvenster opent en vergelijkt die momentopname met de huidige staat van je presentatie.

### Vanuit de git-geschiedenis

1. Klik rechtsboven in de editor op **Synchroniseren** en kies **Git-geschiedenis…**.
2. Klik naast een commit op **Vergelijken**.
3. Het vergelijkingsvenster opent en vergelijkt de presentatie bij die commit met je huidige versie.

::: tip
Sla een momentopname op voordat je grote wijzigingen maakt, zodat je altijd iets hebt om mee te vergelijken. Momentopnamen zijn gratis en direct klaar.
:::

## Het vergelijkingsvenster lezen

Het vergelijkingsvenster bestaat uit twee deelvensters:

### Dialijst (linkerdeelvenster)

Elke dia in je presentatie staat erin met een gekleurde statusstip:

| Kleur | Betekenis |
|-------|---------|
| Groen | Dia is toegevoegd (nieuw in de huidige versie) |
| Rood | Dia is verwijderd (bestond alleen in de oude versie) |
| Oranje | Dia is gewijzigd (elementen of eigenschappen veranderd) |
| Grijs | Dia is ongewijzigd |

Bovenaan staat een overzicht: het totale aantal toegevoegde, verwijderde en gewijzigde dia's.

Klik op een dia in de lijst om de details in het rechterdeelvenster te zien.

### Detailvenster (rechts)

Bij **gewijzigde dia's** toont het deelvenster twee onderdelen:

**Dia-eigenschappen** — wijzigingen aan de dia zelf (achtergrondkleur, sprekersnotities, overgang, sectielabel).

**Wijzigingen in elementen** — een lijst van alle elementen die zijn toegevoegd, verwijderd of gewijzigd. Bij elk item zie je:

- Een pictogram voor het soort wijziging (verplaatst, grootte, inhoud, stijl)
- Het soort element (tekst, afbeelding, vorm, enz.)
- Een statuslabel

Klik op een regel om die uit te klappen en de afzonderlijke eigenschapswijzigingen te zien, bijvoorbeeld:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Soorten wijzigingen

De vergelijking deelt wijzigingen in elementen in deze categorieën in:

| Status | Betekenis | Voorbeeld |
|--------|---------|---------|
| **toegevoegd** | Element staat in de huidige versie, maar niet in de oude | Een nieuwe afbeelding toegevoegd |
| **verwijderd** | Element stond in de oude versie, maar is verwijderd | Een tekstvak verwijderd |
| **verplaatst** | Positie (x, y) is veranderd | Een element naar een nieuwe plek gesleept |
| **grootte gewijzigd** | Afmetingen (breedte, hoogte) zijn veranderd | Een afbeelding breder gemaakt |
| **inhoud gewijzigd** | De inhoud van het element is bewerkt | Tekst aangepast, andere afbeeldingsbron |
| **stijl gewijzigd** | Visuele eigenschappen zijn veranderd | Dekking, vulkleur, hoekafronding |

Als een element zowel is verplaatst als van grootte veranderd, wordt het als "verplaatst" getoond (de belangrijkste ruimtelijke wijziging). Inhoudswijzigingen gaan voor stijlwijzigingen.

## Hoe het vergelijken werkt

De vergelijking koppelt dia's en elementen aan de hand van hun interne ID's, niet op positie of inhoud. Dat betekent:

- **Dia's herschikken** telt niet als wijziging — de vergelijking herkent dat dia 3 naar positie 1 is verplaatst.
- **Elementen herschikken** (naar voren / naar achteren) verandert `zIndex`, wat als stijlwijziging wordt getoond.
- **Een dia dupliceren** maakt een nieuwe dia met nieuwe ID's, dus die verschijnt als "toegevoegd" (niet als "gewijzigde kopie van").

::: tip
Kleine afrondingsverschillen in positie (minder dan 0,5px) worden genegeerd, zodat afrondingen tijdens het slepen geen ruis veroorzaken.
:::

## Tips

- **Snel controleren na grote wijzigingen**: sla een momentopname op, maak je wijzigingen en vergelijk dan om alles na te lopen voordat je presenteert.
- **Wijzigingen van een teamgenoot bekijken**: als iemand naar je gedeelde GitHub-repository pusht, haal dan de git-geschiedenis op en vergelijk diens commit met je lokale versie.
- **Ongewenste veranderingen opsporen**: als een presentatie er na het terugzetten van een back-up anders uitziet, vergelijk dan om te zien welke elementen zijn verschoven.
