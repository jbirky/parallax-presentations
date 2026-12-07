---
source: fdb8ac772423
---

# Plugins gebruiken

Plugins voegen elementen toe die anderen hebben gemaakt: grafieken, simulaties, diagrammen. Elke plugin komt uit een openbare GitHub-repo, en een beheerder controleert elke versie voordat die wordt opgenomen. Je bekijkt ze in de [plugingalerij](https://parallax-presentations.com/plugins), waar elke plugin live op een eigen pagina draait, of vanuit de editor.

## Een plugin installeren

Open in de editor **Invoegen** in de werkbalk en kies onder **Plugins** de optie **Plugins bekijken…** (of **Extra › Plugins › Plugins bekijken…**). Zoek of scrol onder **Bladeren** en kies **Installeren**. Op de pagina van een plugin in de galerij doet **Installeren in Parallax** hetzelfde; zo nodig word je eerst aangemeld.

De elementen van een geïnstalleerde plugin staan onder **Plugins** in het menu **Invoegen** van de werkbalk, in elke presentatie. Je installeert een plugin voor je eigen account; het menu van anderen verandert er niet door.

## Het element van een plugin gebruiken

Voeg het in via **Invoegen › Plugins** en verplaats het of wijzig de grootte zoals bij elk ander element. Om het op het canvas te gebruiken, selecteer je het eerst: het element van een plugin reageert alleen op klikken en aanwijzen zolang het geselecteerd is. De meeste plugins hebben hun instellingen in het element zelf, bijvoorbeeld via een instellingenknop in een hoek.

Als het element geselecteerd is, toont het eigenschappenpaneel welke plugin het is, de versie en een link naar de pagina in de galerij.

Het element van een plugin ziet er hetzelfde uit en werkt hetzelfde als je presenteert, een link deelt of exporteert. Het kan de datasets van de presentatie lezen; zie [Live datasets](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Versies en updates

Een element houdt de versie van de plugin waarmee het is ingevoegd, dus een nieuwe versie verandert nooit een presentatie die je al hebt gemaakt.

Als er een nieuwere versie beschikbaar is, meldt de editor dat boven het canvas, en het eigenschappenpaneel biedt die ook aan. **Bijwerken naar** zet elk element van die plugin in de presentatie over op de nieuwe versie. De instellingen blijven behouden, en met **Ongedaan maken** draai je het terug. **Niet nu** verbergt het aanbod tot je de presentatie opnieuw opent.

Als een versie wordt ingetrokken, tonen de elementen ervan "Deze plugin is niet beschikbaar", en biedt de editor een versie aan die je in plaats daarvan kunt gebruiken.

## Verwijderen

Kies in **Plugins bekijken…** bij de plugin **Geïnstalleerd**. De plugin verdwijnt dan uit **Invoegen › Plugins**. Elementen die al in presentaties staan, worden nog steeds weergegeven, voor jou en voor iedereen die die presentaties opent: een presentatie toont haar plugins, of de kijker ze nu heeft geïnstalleerd of niet.

## Waar een plugin bij kan

Een plugin draait in een sandbox. Hij kan je account, de rest van de presentatie en de pagina eromheen niet zien. Hij ziet alleen de instellingen van zijn eigen element en, als hij erom vraagt, de datasets van de presentatie.

Hij kan alleen de websites bereiken die op zijn pagina in de galerij onder **Bereikt** staan. De meeste plugins bereiken er geen, en werken offline en in geëxporteerde presentaties.

## Zelf publiceren

Zie [Plugins schrijven](./writing-plugins.md).
