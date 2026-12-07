---
source: 692eeb26904e
---

# AI-medewerkers

Geef een AI-chatapp, zoals Claude of ChatGPT, een link naar een van je presentaties, en de AI werkt eraan met je mee terwijl je ermee praat: "wat ontbreekt er nog aan deze presentatie?", "maak dia's van mijn opzet", "maak dia 4 strakker". De AI verschijnt in de presentatie als een extra bewerker, en de wijzigingen zijn direct te zien terwijl de AI ze maakt. Links voor AI-medewerkers horen bij de cloudversie van Parallax.

## Een link maken

1. Open de presentatie en klik op **Delen**, naast **Presenteren** rechtsboven.
2. Kies **Link voor AI-medewerker…**.
3. Geef de link een naam, zoals "Claude", en kies hoelang hij geldig is: 7, 30 of 90 dagen, of altijd.
4. Klik op **Link maken** en daarna op **Kopiëren**.

De link wordt maar één keer getoond. Ben je hem kwijt, maak dan een nieuwe en trek de oude in.

## De link aan je AI-app toevoegen

| App | Waar de link komt |
|-----|---------------------|
| Claude (claude.ai en Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Plak de link en kies **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (op het web) | **Plugins › + › Add custom MCP server**. Plak de link als **Server URL**, kies **No authentication** en maak hem aan als plug-in. |
| Andere apps | Elke app die een externe MCP-server via de URL kan toevoegen, zonder authenticatie. |

Goed om te weten:

- Met het gratis abonnement van Claude kun je één eigen connector toevoegen, dus één presentatie tegelijk.
- Bij de Team- en Enterprise-abonnementen van Claude kan alleen een Owner connectors toevoegen, en die gelden dan voor iedereen in de organisatie. Voeg links daarom liever toe aan een persoonlijk account.
- Ook met het gratis abonnement van ChatGPT kun je een link als plug-in toevoegen. Typ **@** en kies de plug-in in elk bericht waarin je hem wilt gebruiken. In Business- en Enterprise-werkruimten kunnen alleen beheerders plug-ins toevoegen.
- Plak je de link in plaats daarvan in een chatbericht, dan opent hij een pagina met de presentatie als tekst. Die kan de AI lezen, maar er geen verbinding mee maken.

## Wat de AI kan doen

Zodra de link is toegevoegd, heeft de AI hulpmiddelen om de presentatie te lezen en te wijzigen:

| Hulpmiddel | Wat het doet |
|------|--------------|
| `get_deck` | Leest de opzet: van elke dia het nummer, de titel, de indeling, de minuten, wat erop staat, en in het kort de opzetnotities en sprekersnotities |
| `get_slide` | Leest één dia volledig: elk element met zijn positie en grootte, de tekst, wat er gebeurt als je erop klikt, en waarschuwingen voor alles wat buiten de dia valt of overlapt |
| `get_theme` | Leest het thema: de kleuren, lettertypen en tekststijlen, het stylesheet van de presentatie zonder eventueel weggelaten regels, en wat een stylesheet kan aansturen |
| `render_slide` | Bekijkt een dia als afbeelding, zoals die er tijdens het presenteren uitziet met alle stappen zichtbaar, om te controleren hoe de wijzigingen uitpakken |
| `render_deck` | Bekijkt alle dia's tegelijk, klein en genummerd, om een hele presentatie in één oogopslag te beoordelen |
| `check_deck` | Somt de problemen op elke dia op zonder ze te tekenen: tekst die buiten de rand valt of overlapt, dia's zonder titel of met te veel woorden, kleine tekst, afbeeldingen zonder alt-tekst, ontbrekende bronvermeldingen, sprekersnotities en minuten |
| `show_deck` | Toont je de presentatie live in de chat, in apps die dat kunnen (zie hieronder); in andere apps geeft het je een link om de presentatie in de editor te openen |
| `list_datasets` | Leest de datasets die aan de presentatie gekoppeld zijn (**Extra › Datasets…**): hun kolommen, grootte en eerste rijen |
| `add_slide`, `update_slide` | Voegt een dia met een indeling toe of wijzigt er een: de indeling, titel, ondertitel en hoofdtekst, sprekersnotities, minuten en achtergrond |
| `move_slide`, `delete_slide` | Verplaatst of verwijdert een dia |
| `add_element`, `update_element`, `delete_element` | Voegt een tekstvak, vorm, grafiek, formule, tabel, codeblok, LaTeX- of TikZ-afbeelding, tijdlijn, publieksenquête, HTML-embed of diagram toe; verplaatst elk element, wijzigt de grootte of verwijdert het; wijzigt de inhoud van een element |
| `add_image`, `request_upload` | Voegt een afbeelding toe, met alt-tekst: via een openbaar webadres, als klein bestand dat de AI zelf maakt, of uit een bestand dat naar een eenmalig uploadadres is gestuurd (Claude Code stuurt het met `curl`). Afbeeldingen worden bewaard bij de uploads van de presentatie, in de opslag van de eigenaar. Een databestand dat op dezelfde manier wordt gestuurd, wordt een dataset |
| `add_dataset` | Voegt gegevens (CSV, TSV of JSON) toe als een van je datasets, gekoppeld aan de presentatie zodat de grafieken ze kunnen weergeven. Vervangt nooit een dataset van jou: een naam die je al gebruikt, krijgt `_2` |
| `get_element_guide` | Leest hoe een grafiek of diagram beschreven wordt: de velden, sjablonen en een voorbeeld |
| `update_outline` | Wijzigt de opzetnotities, minuten en sectie van een dia, maar nooit wat er op de dia staat |
| `update_deck` | Wijzigt de titel, het thema, het lettertype, de tekststijlen (de grootte van titels, koppen en hoofdtekst, en het lettertype en de dikte van koppen), de eigen kleuren en het stylesheet van de presentatie (zoals de tabbladen Aanpassen en CSS van het paneel Thema's die instellen), de overgang en de duur van de presentatie |
| `import_beamer` | Zet LaTeX Beamer-broncode om in dia's, zoals **Bestand › Importeren › LaTeX Beamer…** doet, met de bronnen die erin worden aangehaald |
| `apply_edits` | Voert meerdere van deze wijzigingen tegelijk uit, alles of niets |

De AI vult dia's via hun indeling, dus de tekst komt op de plaatsen van de indeling terecht en wordt verkleind zodat hij past. De AI schrijft Markdown, met `$…$` voor wiskunde en `[@key]` voor bronvermeldingen. Wat je tijdens het presenteren hebt getekend en je oefenrondes worden nooit gelezen of gewijzigd.

Naast tekst kan de AI ook dit toevoegen en wijzigen: grafieken (2D en 3D, schuifregelaars, vectorvelden en gegevens uit je datasets), formules met gelabelde onderdelen, tabellen, code, LaTeX- en TikZ-afbeeldingen, tijdlijnen, afbeeldingsviewers (diep inzoomen en vergelijken), HTML-embeds met je eigen JavaScript (bijvoorbeeld een JSXGraph- of D3-plot), diagrammen van schakelingen, Feynman-diagrammen, logische schakelingen, vrijlichaamsdiagrammen, Venn-diagrammen, timingdiagrammen, stralengangen, meetkunde en neurale netwerken, Gantt-diagrammen, muzieknotatie, het periodiek systeem en bolfuncties. Grafieken en diagrammen worden gecontroleerd zoals hun editors dat doen, zodat een fout wordt opgemerkt voordat die op de dia belandt, en de AI kan een dia bekijken om te zien hoe het resultaat eruitziet. Diagrammen beginnen vaak met dezelfde sjablonen die hun editors aanbieden.

Een HTML-embed die de AI schrijft, draait afgeschermd van de rest van de presentatie, net als een embed die je zelf plakt. De AI kan afbeeldingen toevoegen, maar geen video, moleculen of plug-ins; die beschrijft de AI, en jij voegt ze toe. Verplaatsen en de grootte wijzigen kan de AI wel. Als de AI een tekstvak wijzigt, wordt alle tekst erin vervangen, dus kleuren en groottes die je er met de hand in hebt ingesteld, verdwijnen.

## Meekijken

Terwijl de AI werkt, staat hij bij de avatars boven in de editor, onder de naam van de link en met een bot-pictogram, op de dia waaraan hij werkt. Klik erop om naar die dia te gaan. De elementen die de AI net heeft gewijzigd, krijgen een omlijning met zijn naam. Twee minuten nadat de AI stopt, verdwijnt hij uit de avatars.

De wijzigingen verschijnen meteen in elke geopende kopie van de presentatie, net als die van andere bewerkers.

Je kunt ook in de chat meekijken. In apps die MCP Apps tonen, waaronder claude.ai en ChatGPT, opent `show_deck` de presentatie in een viewer onder het bericht van de AI. Een paar seconden na elke wijziging laadt de viewer opnieuw, op de dia die de AI heeft gewijzigd. Vink **Wijzigingen volgen** uit om op de dia te blijven waar je bent. De AI weet naar welke dia je kijkt, dus "maak deze titel korter" gaat over die dia. **Openen in editor** opent de presentatie in Parallax, en **Volledig scherm** vult het chatvenster, als de app dat toestaat. De viewer toont de presentatie zoals die gepresenteerd wordt, via een link die na een half uur niet meer werkt; de viewer haalt zelf een nieuwe. Als de link wordt ingetrokken, stopt de viewer met het volgen van wijzigingen.

Sommige apps laten de viewer geen pagina's van parallax-presentations.com in de chat tonen; Claude doet dat niet voor de meeste connectors die je zelf toevoegt. Daar tekent de viewer de presentatie zelf, op basis van dezelfde bestanden. Elementen die een andere pagina in een kader tonen, zoals plug-ins en ingesloten websites, blijven daar leeg; **Openen in editor** toont ze wel.

- **Een sessie ongedaan maken.** Vóór de eerste wijziging van de AI na een half uur zonder wijzigingen wordt een versie opgeslagen met de naam "Vóór de bewerkingen van Claude" (met de naam van de link). Wil je de sessie ongedaan maken, zet die versie dan terug via **Geschiedenis**. Van deze versies bewaart elke presentatie de vijf nieuwste.
- **Waar je in typt, blijft van jou.** De AI kan geen tekstvak wijzigen waarin je aan het typen bent, en ook geen element waarvan je de editor open hebt. De AI krijgt te horen wie ermee bezig is, zodat hij kan wachten of iets anders kan doen.

## Links beheren

Kies opnieuw **Delen › Link voor AI-medewerker…** om alle links naar de presentatie te zien, met wanneer elke link verloopt en wanneer hij voor het laatst is gebruikt.

| Om | Doe je dit |
|----|---------|
| Een link 30 dagen langer geldig te maken | Klik op de knop om hem te verlengen. De link blijft hetzelfde. |
| Een link niet meer te laten werken | Klik op de knop om hem in te trekken. De AI-app verliest direct de toegang. |

Een presentatie kan maximaal 10 links hebben. Alleen de eigenaar kan ze maken, verlengen of intrekken; bewerkers zien ze niet.

## Links privé houden

Iedereen die een link heeft, kan de presentatie ermee lezen en wijzigen, dus behandel hem als een wachtwoord. Plak hem nergens waar anderen hem kunnen zien, en trek hem in als je klaar bent. Links die verlopen zijn de veiligere keuze.

Meldt een AI-app dat de link niet werkt, dan is hij ingetrokken of verlopen, of is de presentatie verwijderd. Maak dan een nieuwe.
