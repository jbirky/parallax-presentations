---
source: b1a8f0c103d1
---

# Versiegeschiedenis

**Bestand › Versiegeschiedenis…** bewaart versies van een presentatie waar je naar terug kunt gaan, en laat zien wat er tussen een versie en nu is veranderd.

## Versies opslaan en terugzetten

1. Kies **Bestand › Versiegeschiedenis…**.
2. Typ eventueel een naam voor de versie (dat hoeft niet) en klik op **Opslaan**.
3. Om terug te gaan naar een versie klik je op **Terugzetten** ernaast.

Er wordt ook een versie opgeslagen voordat een AI-agent na een tijdje zijn eerste wijziging maakt, zodat je die wijzigingen ook hier ongedaan kunt maken (zie [AI-medewerkers](./ai-collaborators.md)).

## Versies vergelijken

Vergelijk twee willekeurige versies om precies te zien wat er is veranderd: welke dia's zijn toegevoegd of verwijderd, en welke elementen zijn verplaatst, van grootte veranderd of een andere inhoud hebben gekregen.

## De vergelijking openen

Je kunt versies op twee manieren vergelijken:

### Vanuit snapshots

1. Open je presentatie in de editor.
2. Kies **Bestand › Versiegeschiedenis…**.
3. Klik naast een opgeslagen snapshot op **Vergelijken**.
4. De vergelijkingsweergave opent en vergelijkt die snapshot met de huidige staat van je presentatie.

### Vanuit de git-geschiedenis

1. Klik rechtsboven in de editor op **Synchroniseren** en kies **Git-geschiedenis…**.
2. Klik naast een commit op **Vergelijken**.
3. De vergelijkingsweergave opent en vergelijkt de presentatie bij die commit met je huidige versie.

::: tip
Sla een snapshot op voordat je grote wijzigingen maakt, zodat je altijd iets hebt om mee te vergelijken. Snapshots zijn gratis en direct klaar.
:::

## De vergelijkingsweergave lezen

De vergelijkingsweergave is een venster met twee deelvensters:

### Dialijst (linkerdeelvenster)

Elke dia in je presentatie staat erin met een gekleurde statusstip:

| Kleur | Betekenis |
|-------|---------|
| Groen | Dia is toegevoegd (nieuw in de huidige versie) |
| Rood | Dia is verwijderd (bestond alleen in de oude versie) |
| Oranje | Dia is gewijzigd (elementen of eigenschappen veranderd) |
| Grijs | Dia is ongewijzigd |

Bovenaan staat een overzicht: het totale aantal toegevoegde, verwijderde en gewijzigde dia's.

Klik op een dia in de lijst om de details ervan in het rechterdeelvenster te zien.

### Detailvenster (rechts)

Voor **gewijzigde dia's** toont het venster twee onderdelen:

**Dia-eigenschappen**: wijzigingen aan de dia zelf (achtergrondkleur, sprekersnotities, overgang, sectielabel).

**Elementwijzigingen**: een lijst van alle elementen die zijn toegevoegd, verwijderd of gewijzigd. Bij elk item zie je:

- Een pictogram dat het soort wijziging aangeeft (verplaatsing, formaatwijziging, inhoudswijziging, stijlwijziging)
- Het type element (tekst, afbeelding, vorm, enz.)
- Een statuslabel

Klik op een rij met een elementwijziging om die uit te klappen en de verschillen per eigenschap te zien, bijvoorbeeld:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Soorten wijzigingen

De vergelijking deelt elementwijzigingen in deze categorieën in:

| Status | Betekenis | Voorbeeld |
|--------|---------|---------|
| **added** | Element bestaat in de huidige versie, maar niet in de oude | Nieuwe afbeelding toegevoegd |
| **removed** | Element bestond in de oude versie, maar is verwijderd | Tekstvak verwijderd |
| **moved** | Positie (x, y) is veranderd | Element naar een nieuwe plek gesleept |
| **resized** | Afmetingen (breedte, hoogte) zijn veranderd | Afbeelding breder gemaakt |
| **content-changed** | De inhoud van het element is bewerkt | Tekst gewijzigd, src van afbeelding vervangen |
| **style-changed** | Visuele eigenschappen zijn veranderd | Dekking, vulkleur, hoekafronding |

Als een element zowel verplaatst als van grootte veranderd is, wordt het als "moved" getoond (de belangrijkste ruimtelijke wijziging). Inhoudswijzigingen gaan voor stijlwijzigingen.

## Hoe het koppelen werkt

De vergelijking koppelt dia's en elementen aan de hand van hun interne ID's, niet op positie of inhoud. Dat betekent:

- **Dia's in een andere volgorde zetten** telt niet als wijziging: de vergelijking herkent dat dia 3 naar positie 1 is verplaatst.
- **Elementen in een andere volgorde zetten** (naar voren / naar achteren) verandert `zIndex`, wat als stijlwijziging wordt getoond.
- **Een dia dupliceren** maakt een nieuwe dia met nieuwe ID's, dus die verschijnt als "toegevoegd" (niet als "gewijzigde kopie van").

::: tip
Kleine afrondingsverschillen in positie (minder dan 0,5px) worden genegeerd, zodat afrondingen tijdens het slepen geen ruis veroorzaken.
:::

## Tips

- **Snel controleren na grote bewerkingen**: sla een snapshot op, maak je wijzigingen en vergelijk dan om alles na te lopen voordat je presenteert.
- **Wijzigingen van een teamgenoot bekijken**: als iemand naar je gedeelde GitHub-repository pusht, haal dan de git-geschiedenis op en vergelijk hun commit met je lokale versie.
- **Ongewenste veranderingen opsporen**: als een presentatie er anders uitziet na het terugzetten van een back-up, vergelijk dan om te zien welke elementen zijn verschoven.
