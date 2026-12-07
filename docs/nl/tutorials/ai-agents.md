---
source: e8f725945a2a
---

# AI-agents: Claude en MCP

Een AI-agent kan in Parallax een presentatie opbouwen terwijl je meekijkt: hij plant de presentatie samen met jou, voegt de dia's toe met diagrammen, formules en sprekersnotities, en bekijkt elke dia die hij heeft gewijzigd. De agent draait in je eigen AI-app, op je eigen abonnement. Parallax geeft hem via een MCP-server de tools om presentaties te lezen en te wijzigen. AI-agents zijn onderdeel van de cloudversie van Parallax.

Er zijn vier manieren om er een te koppelen:

| Je gebruikt | Koppelen met | De agent werkt aan |
|---------|--------------|--------------------|
| Claude: claude.ai, de desktop-app, Cowork of Claude Code | De Parallax-plugin, door in te loggen | Je hele account |
| ChatGPT of een andere MCP-app | De MCP-server van je account, `/mcp`, door in te loggen | Je hele account |
| Een script, of een agent die niet kan inloggen | `/mcp` en een AI-toegangstoken | Je hele account |
| Claude of ChatGPT, voor één presentatie | Een [AI-samenwerkerslink](./ai-collaborators.md) | Eén presentatie |

In deze handleiding stel je de eerste in, daarna zie je de andere. Welke je ook gebruikt: de agent verschijnt bij de avatars van de presentatie, zijn wijzigingen zijn direct zichtbaar en voordat hij begint wordt er een versie opgeslagen, zodat je zijn werk via **Geschiedenis** ongedaan kunt maken.

## 1. De plugin toevoegen

De plugin koppelt Claude aan je account en leert hem hoe een presentatie tot stand komt. Je logt in met je Parallax-account: je hoeft geen token aan te maken of te plakken.

### In claude.ai, de desktop-app of Cowork

1. Open **Customize › Plugins › Add › Add marketplace**, voer `jbirky/parallax-agent` in en voeg dan de plugin **parallax** toe.
2. Klik op het tabblad **Connectors** van de plugin op **Connect**. Het inlogscherm van Parallax wordt geopend: log in en geef Claude toestemming om je account te gebruiken.
3. Skills hebben code-uitvoering nodig. Die vind je onder **Settings › Capabilities**.

Een plugin die je in claude.ai toevoegt, verschijnt ook in Claude Code.

### In Claude Code

Voeg de marketplace van de plugin toe en installeer de plugin:

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Voer daarna `/mcp` uit, kies `plugin:parallax:parallax` en kies **Authenticate**. Het inlogscherm van Parallax wordt in je browser geopend: log in en geef Claude Code toestemming om je account te gebruiken. Controleer de verbinding:

```text
/parallax:connect
```

Claude vertelt hoeveel presentaties hij kan zien, of wat er mis is en hoe je het oplost.

## 2. Een presentatie opbouwen

Vraag om een presentatie en noem het onderwerp, de duur en het publiek. In Claude Code en Cowork is daar een opdracht voor:

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

Vraag het in claude.ai gewoon in woorden: "Maak een inleiding van 15 minuten over RC-filters voor tweedejaarsstudenten."

Claude werkt zoals een zorgvuldige spreker:

1. Hij vraagt naar alles wat hij nodig heeft en wat je nog niet hebt gezegd, zoals het publiek of de duur.
2. Hij stelt een opzet voor: diatitels in secties, elk met het aantal minuten, samen precies de duur van de presentatie. Daarna stopt hij en wacht hij op jou.
3. Als je de opzet goedkeurt of aanpast, maakt hij de presentatie in een thema dat bij het onderwerp past en geeft hij je een link om die in de editor te openen.
4. Hij voegt de dia's toe via hun indelingen, met notities bij de opzet, minuten, secties en sprekersnotities, en bouwt diagrammen, grafieken en formules als Parallax-elementen, niet als afbeeldingen.
5. Hij rendert elke dia die af is en lost op wat uitloopt, overlapt of te klein is om te lezen.

Open de link om de dia's te zien binnenkomen. Je kunt gewoon blijven bewerken terwijl Claude werkt: een tekstvak waarin je typt, blijft van jou tot je klaar bent.

## 3. Van een artikel een presentatie maken

Geef een arXiv-id of -link, of het pad van een pdf of een map met LaTeX-bronbestanden, samen met de duur:

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

In Claude Code en Cowork leest een `paper-reader`-agent het artikel zelfstandig, zodat de lange tekst buiten je gesprek blijft, en zet hij de figuren die de presentatie waarschijnlijk gebruikt om naar PNG-bestanden. In claude.ai leest Claude het artikel in de chat. Daarna laat Claude je de bewering en de belangrijkste resultaten van het artikel zien, samen met de opzet die hij voorstelt. Zodra je die goedkeurt, bouwt Claude de presentatie op met de eigen figuren van het artikel, geüpload naar de dia's met bronvermelding, en met de belangrijkste formules. Hij beoordeelt de afgeronde presentatie, lost op wat opgelost moet worden en vertelt je welke figuren misschien bijgesneden moeten worden en wat hij heeft weggelaten.

::: warning
Figuren zijn van de auteurs van het artikel. Controleer de licentie van het artikel voordat je een presentatie openbaar deelt: arXiv toont die op de abstractpagina. Claude vertelt je de licentie als hij die vindt, en welke figuren volgens het artikel zijn overgenomen met toestemming van een uitgever.
:::

## 4. Een presentatie laten beoordelen

```text
/parallax:review my thesis defense, focus on the figures
```

Claude zoekt de presentatie op titel (of neemt de presentatie die je het laatst hebt gewijzigd), controleert elke dia, bekijkt de hele presentatie in één afbeelding en geeft terug wat er verbeterd moet worden, gerangschikt op belang en met dianummers. Een beoordeling wijzigt de presentatie nooit. Vraag Claude om de verbeteringen door te voeren waarmee je het eens bent.

## Vragen in je eigen woorden

De opdrachten zijn snelkoppelingen. Je kunt het ook gewoon vragen; Claude gebruikt de skills van de plugin wanneer ze van pas komen:

- "Maak van mijn notities in talk.md een conferentiepresentatie van 12 minuten."
- "Voeg op dia 4 een Feynman-diagram voor comptonverstrooiing toe."
- "Licht op dia 11 de formule toe, één term per klik."
- "Zet results.csv op dia 6 in een grafiek."
- "Laat mijn college eruitzien als een Beamer-presentatie."

## Wat er in de plugin zit

| Onderdeel | Wat het doet |
|------|--------------|
| `/parallax:new-talk` | Een briefing, een opzet met minuten en dan de dia's, gecontroleerd |
| `/parallax:from-paper` | Een presentatie op basis van een arXiv-artikel, een pdf of LaTeX-bronbestanden, met de eigen figuren van het artikel |
| `/parallax:review` | Beoordeelt een presentatie als geheel en rangschikt wat er verbeterd moet worden |
| `/parallax:theme` | Ontwerpt een thema op basis van een beschrijving, een merk, een afbeelding of een webpagina, test het op je dia's en slaat het op in je themabibliotheek |
| `/parallax:new-plugin` | Begint een communityplugin, een nieuw soort dia-element, vanuit de sjabloon en dient die ter beoordeling in als je klaar bent |
| `/parallax:connect` | Controleert de verbinding en vertelt hoe je problemen oplost |
| `building-a-talk` | De werkwijze: publiek, opzet, indelingen, sprekersnotities, controles |
| `paper-to-talk`, `paper-reader` | Maakt van een artikel een briefing voor een presentatie en zet de figuren met bronvermelding op dia's |
| `scientific-figures`, `figure-builder` | Maakt van je data, plotscript of matplotlib-figuur (SVG of PDF) een live grafiek, of een afbeelding als dat niet lukt |
| `diagrams` | Kiest het ingebouwde element voor een onderwerp: grafieken, schakelingen, Feynman, logica, vrijlichaamsdiagrammen, Venn, timing, Gantt, stralengangen, muzieknotatie, meetkunde, TikZ |
| `math-and-notation` | Inline formules, toegelichte formules, afleidingen en scheikunde |
| `deck-themes`, `theme-designer` | Kiest een thema voor het onderwerp en het publiek, past kleuren, lettertypen en de stylesheet aan, ontwerpt een stijl op basis van een voorbeeld met gecontroleerd contrast en bewaart die in je themabibliotheek |
| `beamer-migration` | Zet een LaTeX Beamer-presentatie over naar Parallax: importeert hem, voegt de figuren toe en herstelt wat niet goed is overgekomen |
| `parallax-plugins`, `plugin-developer` | Bouwt een communityplugin vanuit de sjabloon, toetst die aan de regels van Parallax en dient hem ter beoordeling in |
| `review-a-deck`, `deck-reviewer` | Controleert elke dia, bekijkt de hele presentatie en rangschikt verbeteringen |

De skills werken overal. De `/parallax:`-opdrachten, de agents (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) en de rendercontrole werken in Claude Code en Cowork. In claude.ai doet Claude het werk van de agents in de chat.

De plugin is open source, onder de MIT-licentie: [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### De rendercontrole

Als Claude een beurt afsluit nadat hij dia's heeft gewijzigd zonder ze daarna te bekijken, stuurt de plugin hem één keer terug om de gewijzigde dia's te renderen. Zet `PARALLAX_RENDER_GATE=off` in de omgeving waarin Claude Code start om dit uit te schakelen.

## Zonder de plugin: de MCP-server

De MCP-server van je account staat op `https://parallax-presentations.com/mcp`. Een app die inloggen bij MCP-servers ondersteunt, heeft alleen dat adres nodig: voeg het toe als connector en log in bij Parallax als de app daarom vraagt. De agent krijgt dezelfde tools als met de plugin, maar niet de skills van de plugin. Vertel hem daarom meer over wat je wilt: eerst een opzet, één bewering per dia, een render van elke dia die hij wijzigt.

In ChatGPT zijn connectors die dingen wijzigen er voor Business- en Enterprise-werkruimten, toegevoegd door een beheerder: een aangepaste MCP-server met dat adres en OAuth als authenticatie. In claude.ai is de plugin de betere keuze, maar alleen het adres werkt ook als aangepaste connector, onder **Customize › Connectors › Add › Add custom connector**.

### Met een AI-toegangstoken

Maak voor een script, of een agent die niet kan inloggen, een AI-toegangstoken aan:

1. Klik op je dashboard rechtsboven op je avatar en kies **AI-toegang**.
2. Geef het token een naam en kies hoe lang het geldig is: 30 dagen, 90 dagen of een jaar.
3. Laat **Kan presentaties maken en wijzigen** aan staan. Staat dit uit, dan kan het token alleen lezen.
4. Klik op **Token aanmaken** en daarna op **Kopiëren**. Het token wordt maar één keer getoond.

Stuur het mee in de header `Authorization: Bearer plx_pat_…`. In Claude Code bijvoorbeeld:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

In [AI-toegang](./ai-access.md) lees je meer over tokens, zoals waar ze bij kunnen en hoe je er een intrekt.

De server beschrijft zijn tools aan de agent. Daaronder:

| Tools | Wat ze doen |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Je presentaties vinden, of er een maken vanuit een sjabloon of in een thema |
| `get_deck`, `get_slide`, `get_theme` | De opzet, één volledige dia of het thema lezen |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Dia's toevoegen en vullen via hun indelingen, minuten en secties plannen, meerdere wijzigingen tegelijk doorvoeren |
| `add_element`, `get_element_guide` | Grafieken, formules, tabellen, code, TikZ, HTML-embeds en diagrammen toevoegen |
| `request_upload`, `add_image`, `add_dataset` | Afbeeldingen en databestanden vanaf de computer van de agent versturen |
| `import_plot` | Een figuur die is opgeslagen vanuit matplotlib (SVG of PDF) laag voor laag omzetten in een live grafiek van de data |
| `check_deck`, `render_slide`, `render_deck` | Problemen op elke dia vinden en dia's zien zoals ze gepresenteerd worden |
| `save_theme`, `submit_plugin` | De stijl van een presentatie bewaren in je themabibliotheek; een communityplugin ter beoordeling indienen |

## In Claude of ChatGPT: één presentatie

Om in een chat-app aan één presentatie te werken, open je die, klik je op **Delen**, kies je **AI-samenwerkerslink…** en voeg je de link als connector toe aan de app. In [AI-samenwerkers](./ai-collaborators.md) staan de stappen per app. Een link geeft alleen toegang tot die presentatie en je hoeft niet in te loggen.

## Zelf de regie houden

- **Gekoppelde apps:** elke app waarmee je inlogt, staat in **AI-toegang** onder **Gekoppelde apps**, met het moment waarop hij voor het laatst is gebruikt. Een gekoppelde app kan presentaties maken en wijzigen.
- **Ongedaan maken:** voor elke sessie met wijzigingen wordt een versie opgeslagen, vernoemd naar de app of het token, zoals "Vóór de bewerkingen van Claude". Zet die terug via **Geschiedenis**.
- **Alleen-lezen:** een token dat zonder **Kan presentaties maken en wijzigen** is aangemaakt, kan je presentaties lezen maar niet wijzigen.
- **Limieten van je abonnement:** een nieuwe presentatie telt mee voor je abonnement. Zit je aan de limiet, dan wordt de agent geweigerd in plaats van dat hij een presentatie maakt waardoor je oudste presentatie alleen-lezen wordt.
- **Uitschakelen:** klik in **AI-toegang** op het aan/uit-pictogram naast een gekoppelde app, of op het prullenbakpictogram naast een token. De agent verliest direct de toegang en verdwijnt uit de avatars. Met **Weer toestaan** laat je een app weer toe.
- **Wat hij nog niet kan toevoegen:** video, moleculen en plugins. De agent laat een notitie op de dia achter, zodat je ze in de editor kunt toevoegen.

## Problemen oplossen

| Wat er gebeurt | Wat je doet |
|--------------|------------|
| De Parallax-tools verschijnen niet in Claude Code, of `/parallax:connect` zegt dat je moet inloggen | Voer `/mcp` uit, kies `plugin:parallax:parallax` en kies **Authenticate** |
| Claude in claude.ai gebruikt Parallax niet | Open het tabblad **Connectors** van de plugin en controleer of Parallax gekoppeld is |
| Een app meldt dat Parallax hem heeft uitgeschakeld | Je hebt hem uitgeschakeld onder **AI-toegang**. Klik daar ernaast op **Weer toestaan** |
| Een token werkt niet | Het is verlopen, ingetrokken of verkeerd getypt. Maak een nieuw token aan |
| Een token kan presentaties lezen maar niet wijzigen | Het is aangemaakt zonder **Kan presentaties maken en wijzigen**. Maak een nieuw token aan met die optie aan |
| Een wijziging wordt geweigerd omdat iemand aan het typen is | Iemand bewerkt dat tekstvak. De agent probeert het later opnieuw of werkt aan een andere dia |
| Een nieuwe presentatie wordt geweigerd | Je zit aan de limiet van je abonnement. Verwijder een presentatie die je niet meer nodig hebt, of vraag de agent om in een bestaande te werken |
