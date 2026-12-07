---
source: 023d2b9821ca
---

# AI-toegang

**AI-toegang**, in je avatarmenu op het dashboard, is de plek waar je de AI-agents ziet en beheert die in je hele account werken. Een agent kan daar je presentaties opsommen, nieuwe maken op basis van een sjabloon of thema, en de presentaties die je mag bewerken aanpassen terwijl je meekijkt. AI-toegang is onderdeel van de cloudversie van Parallax.

De meeste agents melden zich aan met je Parallax-account: Claude met de Parallax-plugin, in claude.ai, de desktopapp, Cowork of Claude Code, en ChatGPT of een andere MCP-app via de MCP-server van je account. In de tutorial [AI-agents](./ai-agents.md) lees je per agent hoe dat werkt. Voor een script, of een agent die zich niet kan aanmelden, maak je in plaats daarvan een AI-toegangstoken.

Wil je één presentatie delen met een AI-chatapp zoals claude.ai of ChatGPT, gebruik dan een [AI-samenwerkingslink](./ai-collaborators.md).

## Verbonden apps

Elke app waarmee je je aanmeldt, staat onder **Verbonden apps** in **AI-toegang**, met de naam, de site en wanneer de app voor het laatst is gebruikt. Een verbonden app kan presentaties maken en wijzigen, net als een token met **Kan presentaties maken en wijzigen**.

Klik op het aan/uit-pictogram naast een app om die uit te schakelen: de app verliest meteen de toegang, ook als hij zich opnieuw aanmeldt. Met **Opnieuw toestaan** krijgt de app weer toegang.

## Wat de AI kan doen

Aangemeld of met een token heeft een AI alle tools van een AI-samenwerkingslink, voor elke presentatie die jij kunt openen, plus zes extra:

| Tool | Wat het doet |
|------|--------------|
| `list_decks` | Somt je presentaties op, de presentaties die met je gedeeld zijn en die van je teams, met hun id's |
| `create_deck` | Maakt een presentatie, leeg in een thema of op basis van een sjabloon |
| `list_templates` | Somt de sjablonen op waarmee de AI kan beginnen |
| `list_themes` | Somt de thema's op, met hoe elk thema eruitziet |
| `save_theme` | Slaat de vormgeving van een presentatie op in je themabibliotheek, of die van je team, voor je andere presentaties |
| `submit_plugin` | Dient een communityplugin uit de GitHub-repo in ter beoordeling en geeft aan hoe het met de versies ervan staat |

Elk van de andere tools wijst de presentatie aan met het id of de exacte titel. De AI kan bekijken wat jij kunt bekijken en wijzigen wat jij kunt bewerken: een presentatie die je alleen kunt bekijken, of een presentatie boven de limiet van je abonnement, kan de AI lezen maar niet wijzigen.

De wijzigingen verschijnen in de editor terwijl de AI ze maakt, onder de naam van de app of het token bij de avatars, en vóór elke sessie op een presentatie wordt een versie opgeslagen, zodat je ze via **Geschiedenis** ongedaan kunt maken.

Een nieuwe presentatie telt mee voor je abonnement, net als elke andere. Zit je aan de limiet van je abonnement, dan wordt de AI geweigerd in plaats van een presentatie te maken waardoor je oudste presentatie alleen-lezen zou worden.

## AI-toegangstokens

### Een token maken

1. Klik op je dashboard rechtsboven op je avatar en kies **AI-toegang**.
2. Geef het token een naam, zoals "Labscripts", en kies hoe lang het geldig blijft: 30 dagen, 90 dagen of een jaar.
3. Laat **Kan presentaties maken en wijzigen** aan staan, of zet het uit voor een token dat alleen kan lezen.
4. Klik op **Token maken** en daarna op **Kopiëren**.

Het token wordt maar één keer getoond. Ben je het kwijt, maak dan een nieuw token en trek het oude in.

### Een token gebruiken

Stuur het token naar de MCP-server van je account, `https://parallax-presentations.com/mcp`, in de header `Authorization: Bearer plx_pat_…`. In Claude Code bijvoorbeeld:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Elke andere MCP-client die een header kan meesturen, werkt op dezelfde manier.

### Een token intrekken

Open **AI-toegang** opnieuw en klik op het prullenbakpictogram naast het token. De agent die het gebruikt, verliest meteen de toegang en verdwijnt uit de avatars.
