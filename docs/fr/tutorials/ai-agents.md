---
source: e8f725945a2a
---

# Agents IA : Claude et MCP

Un agent IA peut construire un exposé dans Parallax sous vos yeux : il planifie l’exposé avec vous, ajoute les diapositives avec schémas, maths et notes de l’orateur, et regarde chaque diapositive qu’il a modifiée. L’agent tourne dans votre propre application d’IA, avec votre propre abonnement ; Parallax lui donne les outils pour lire et modifier des présentations, via un serveur MCP. Les agents IA font partie de la version cloud de Parallax.

Il y a quatre façons d’en connecter un :

| Vous utilisez | Connexion via | L’agent travaille sur |
|---------|--------------|--------------------|
| Claude : claude.ai, l’application de bureau, Cowork ou Claude Code | Le plugin Parallax, en vous connectant | Tout votre compte |
| ChatGPT ou une autre application MCP | Le serveur MCP de votre compte, `/mcp`, en vous connectant | Tout votre compte |
| Un script, ou un agent qui ne peut pas se connecter | `/mcp` et un jeton d’accès IA | Tout votre compte |
| Claude ou ChatGPT, pour une seule présentation | Un [lien de collaborateur IA](./ai-collaborators.md) | Une présentation |

Ce tutoriel met en place la première, puis présente les autres. Quelle que soit celle que vous utilisez, l’agent apparaît parmi les avatars de la présentation, ses modifications s’affichent au fur et à mesure, et une version est enregistrée avant qu’il commence, pour que vous puissiez annuler son travail depuis **Historique**.

## 1. Ajouter le plugin

Le plugin connecte Claude à votre compte et lui apprend comment se construit un exposé. Vous vous connectez avec votre compte Parallax : aucun jeton à créer ni à coller.

### Dans claude.ai, l’application de bureau ou Cowork

1. Ouvrez **Customize › Plugins › Add › Add marketplace**, saisissez `jbirky/parallax-agent`, puis ajoutez le plugin **parallax**.
2. Dans l’onglet **Connectors** du plugin, cliquez sur **Connect**. La page de connexion de Parallax s’ouvre : connectez-vous, puis autorisez Claude à utiliser votre compte.
3. Les skills nécessitent l’exécution de code, qui se trouve dans **Settings › Capabilities**.

Un plugin ajouté sur claude.ai apparaît aussi dans Claude Code.

### Dans Claude Code

Ajoutez la marketplace du plugin et installez le plugin :

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Lancez ensuite `/mcp`, choisissez `plugin:parallax:parallax` puis **Authenticate**. La page de connexion de Parallax s’ouvre dans votre navigateur : connectez-vous, puis autorisez Claude Code à utiliser votre compte. Vérifiez la connexion :

```text
/parallax:connect
```

Claude indique combien de présentations il voit, ou ce qui ne va pas et comment le corriger.

## 2. Construire un exposé

Demandez un exposé en précisant son sujet, sa durée et son public. Dans Claude Code et Cowork, il existe une commande pour cela :

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

Dans claude.ai, demandez-le avec vos mots : « Fais une introduction de 15 minutes aux filtres RC pour des étudiants de deuxième année. »

Claude travaille comme le ferait un orateur soigneux :

1. Il vous interroge sur ce dont il a besoin et que vous n’avez pas précisé, comme le public ou la durée.
2. Il propose un plan : des titres de diapositives répartis en sections, chacun avec ses minutes, dont le total correspond à la durée de l’exposé. Puis il s’arrête et attend votre réponse.
3. Quand vous approuvez ou modifiez le plan, il crée la présentation dans un thème adapté au sujet et vous donne un lien pour l’ouvrir dans l’éditeur.
4. Il ajoute les diapositives via leurs dispositions, avec notes de plan, minutes, sections et notes de l’orateur, et construit schémas, graphiques et équations sous forme d’éléments Parallax, pas d’images.
5. Il fait le rendu de chaque diapositive terminée et corrige ce qui déborde, se chevauche ou est trop petit pour être lu.

Ouvrez le lien pour voir arriver les diapositives. Vous pouvez continuer à modifier pendant que Claude travaille : une zone de texte dans laquelle vous tapez reste à vous jusqu’à ce que vous ayez fini.

## 3. Transformer un article en exposé

Donnez un identifiant ou un lien arXiv, ou le chemin d’un PDF ou d’un dossier source LaTeX, avec la durée :

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

Dans Claude Code et Cowork, un agent `paper-reader` lit l’article de son côté, pour que le long texte reste hors de votre conversation, et convertit en fichiers PNG les figures que l’exposé utilisera probablement ; dans claude.ai, Claude le lit dans la conversation. Claude vous présente ensuite l’apport de l’article et ses principaux résultats, avec le plan qu’il propose. Une fois le plan approuvé, Claude construit l’exposé avec les figures de l’article importées sur les diapositives et créditées, ainsi que ses équations clés. Il relit la présentation terminée, corrige ce qui doit l’être, et vous indique quelles figures pourraient nécessiter un rognage et ce qu’il a laissé de côté.

::: warning
Les figures appartiennent aux auteurs de l’article. Avant de partager un exposé publiquement, vérifiez la licence de l’article : arXiv l’indique sur la page du résumé. Claude vous donne la licence quand il la trouve, ainsi que les figures que l’article déclare reproduites avec l’autorisation d’un éditeur.
:::

## 4. Relire une présentation

```text
/parallax:review my thesis defense, focus on the figures
```

Claude trouve la présentation par son titre (ou prend celle que vous avez modifiée en dernier), vérifie chaque diapositive, regarde toute la présentation en une seule image, et vous renvoie ce qu’il faut corriger, classé par importance, avec les numéros de diapositive. Une relecture ne modifie jamais la présentation. Demandez à Claude d’appliquer les corrections que vous approuvez.

## Demander avec vos propres mots

Les commandes sont des raccourcis. Vous pouvez aussi simplement demander, et Claude utilise les skills du plugin quand elles conviennent :

- « Transforme mes notes de talk.md en exposé de conférence de 12 minutes. »
- « Ajoute un diagramme de Feynman de la diffusion Compton sur la diapositive 4. »
- « Sur la diapositive 11, annote l’équation, un terme par clic. »
- « Trace results.csv sous forme de graphique sur la diapositive 6. »
- « Donne à mon cours l’apparence d’une présentation Beamer. »

## Contenu du plugin

| Élément | Rôle |
|------|--------------|
| `/parallax:new-talk` | Un cahier des charges, un plan avec les minutes, puis les diapositives, vérifiées |
| `/parallax:from-paper` | Un exposé à partir d’un article arXiv, d’un PDF ou d’une source LaTeX, avec les figures de l’article |
| `/parallax:review` | Relit une présentation dans son ensemble et classe ce qu’il faut corriger |
| `/parallax:theme` | Conçoit un thème à partir d’une description, d’une marque, d’une image ou d’une page web, le vérifie sur vos diapositives et l’enregistre dans votre bibliothèque de thèmes |
| `/parallax:new-plugin` | Démarre un plugin communautaire, un nouveau type d’élément de diapositive, à partir du modèle, et le soumet à validation quand vous êtes prêt |
| `/parallax:connect` | Vérifie la connexion et indique comment la corriger |
| `building-a-talk` | La méthode : public, plan, dispositions, notes de l’orateur, vérifications |
| `paper-to-talk`, `paper-reader` | Tire d’un article le cahier des charges d’un exposé et place ses figures sur les diapositives en les créditant |
| `scientific-figures`, `figure-builder` | Transforme vos données, votre script de tracé ou votre figure matplotlib (SVG ou PDF) en graphique dynamique, ou en image quand ce n’est pas possible |
| `diagrams` | Choisit l’élément intégré adapté au sujet : graphiques, circuits, Feynman, logique, bilans des forces, Venn, chronogrammes, Gantt, tracés de rayons, notation musicale, géométrie, TikZ |
| `math-and-notation` | Maths en ligne, équations annotées, démonstrations et chimie |
| `deck-themes`, `theme-designer` | Choisit un thème adapté au sujet et au public, ajuste couleurs, polices et feuille de style, conçoit un style à partir d’une référence en vérifiant son contraste, et le conserve dans votre bibliothèque de thèmes |
| `beamer-migration` | Fait passer un exposé LaTeX Beamer dans Parallax : l’importe, y place ses figures et corrige ce qui n’a pas été repris |
| `parallax-plugins`, `plugin-developer` | Construit un plugin communautaire à partir du modèle, le vérifie selon les règles de Parallax et le soumet à validation |
| `review-a-deck`, `deck-reviewer` | Vérifie chaque diapositive, regarde toute la présentation, classe les corrections |

Les skills fonctionnent partout. Les commandes `/parallax:`, les agents (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) et le contrôle de rendu tournent dans Claude Code et Cowork ; dans claude.ai, Claude fait le travail des agents dans la conversation.

Le plugin est open source, sous licence MIT : [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### Le contrôle de rendu

Quand Claude termine un tour après avoir modifié des diapositives sans les avoir regardées depuis, le plugin le renvoie une fois faire le rendu des diapositives modifiées. Pour le désactiver, définissez `PARALLAX_RENDER_GATE=off` dans l’environnement où Claude Code démarre.

## Sans le plugin : le serveur MCP

Le serveur MCP de votre compte se trouve à l’adresse `https://parallax-presentations.com/mcp`. Une application qui permet de se connecter à des serveurs MCP n’a besoin que de cette adresse : ajoutez-la comme connecteur, et connectez-vous à Parallax quand l’application le demande. L’agent dispose des mêmes outils qu’avec le plugin, mais pas des skills du plugin : précisez-lui donc davantage ce que vous voulez, par exemple un plan d’abord, une idée par diapositive, un rendu de chaque diapositive modifiée.

Dans ChatGPT, les connecteurs qui modifient des contenus sont réservés aux espaces Business et Enterprise, et ajoutés par un administrateur : un serveur MCP personnalisé avec cette adresse, et OAuth comme authentification. Dans claude.ai, le plugin est la meilleure solution, mais l’adresse seule fonctionne aussi comme connecteur personnalisé, sous **Customize › Connectors › Add › Add custom connector**.

### Avec un jeton d’accès IA

Pour un script, ou un agent qui ne peut pas se connecter, créez un jeton d’accès IA :

1. Sur votre tableau de bord, cliquez sur votre avatar en haut à droite et choisissez **Accès IA**.
2. Nommez le jeton et choisissez sa durée de validité : 30 jours, 90 jours ou un an.
3. Laissez **Peut créer et modifier des présentations** activé. Désactivé, le jeton ne peut que lire.
4. Cliquez sur **Créer le jeton**, puis sur **Copier**. Le jeton n’est affiché qu’une seule fois.

Envoyez-le dans l’en-tête `Authorization: Bearer plx_pat_…`. Dans Claude Code, par exemple :

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

La page [Accès IA](./ai-access.md) en dit plus sur les jetons, par exemple ce à quoi ils donnent accès et comment en révoquer un.

Le serveur décrit ses outils à l’agent. En voici quelques-uns :

| Outils | Rôle |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Trouver vos présentations, ou en créer une à partir d’un modèle ou dans un thème |
| `get_deck`, `get_slide`, `get_theme` | Lire le plan, une diapositive en entier, ou le thème |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Ajouter et remplir des diapositives via leurs dispositions, planifier minutes et sections, faire plusieurs modifications à la fois |
| `add_element`, `get_element_guide` | Ajouter graphiques, équations, tableaux, code, TikZ, intégrations HTML et schémas |
| `request_upload`, `add_image`, `add_dataset` | Envoyer des images et des fichiers de données depuis l’ordinateur de l’agent |
| `import_plot` | Transformer une figure enregistrée depuis matplotlib (SVG ou PDF) en graphique dynamique de ses données, calque par calque |
| `check_deck`, `render_slide`, `render_deck` | Repérer les problèmes sur chaque diapositive, et voir les diapositives telles qu’elles sont présentées |
| `save_theme`, `submit_plugin` | Conserver le style d’une présentation dans votre bibliothèque de thèmes ; soumettre un plugin communautaire à validation |

## Dans Claude ou ChatGPT : une seule présentation

Pour travailler sur une seule présentation dans une application de conversation, ouvrez-la, cliquez sur **Partager**, choisissez **Lien de collaborateur IA…** et ajoutez le lien à l’application comme connecteur. La page [Collaborateurs IA](./ai-collaborators.md) donne les étapes pour chaque application. Un lien ne donne accès qu’à cette présentation, et ne nécessite aucune connexion.

## Garder le contrôle

- **Applications connectées :** chaque application depuis laquelle vous vous connectez apparaît dans **Accès IA**, sous **Applications connectées**, avec sa dernière utilisation. Une application connectée peut créer et modifier des présentations.
- **Annuler :** une version est enregistrée avant chaque session de modifications, nommée d’après l’application ou le jeton, par exemple « Avant les modifications de Claude ». Restaurez-la depuis **Historique**.
- **Lecture seule :** un jeton créé sans **Peut créer et modifier des présentations** peut lire vos présentations mais pas les modifier.
- **Limites du forfait :** une nouvelle présentation compte dans votre forfait. Une fois la limite atteinte, l’agent est refusé plutôt que d’en créer une qui ferait passer votre plus ancienne présentation en lecture seule.
- **Désactiver :** dans **Accès IA**, cliquez sur l’icône d’alimentation à côté d’une application connectée, ou sur l’icône de corbeille à côté d’un jeton. L’agent perd immédiatement l’accès et quitte les avatars. **Autoriser à nouveau** redonne l’accès à une application.
- **Ce qu’il ne peut pas encore ajouter :** vidéos, molécules et plugins. L’agent laisse une note sur la diapositive pour que vous les ajoutiez dans l’éditeur.

## Dépannage

| Problème | Que faire |
|--------------|------------|
| Les outils Parallax n’apparaissent pas dans Claude Code, ou `/parallax:connect` demande de se connecter | Lancez `/mcp`, choisissez `plugin:parallax:parallax` puis **Authenticate** |
| Claude dans claude.ai n’utilise pas Parallax | Ouvrez l’onglet **Connectors** du plugin et vérifiez que Parallax est connecté |
| Une application indique que Parallax l’a désactivée | Vous l’avez désactivée dans **Accès IA**. Cliquez sur **Autoriser à nouveau** à côté d’elle |
| Un jeton ne fonctionne pas | Il a expiré, a été révoqué ou a été mal saisi. Créez-en un nouveau |
| Un jeton peut lire mais pas modifier les présentations | Il a été créé sans **Peut créer et modifier des présentations**. Créez-en un nouveau avec cette option activée |
| Une modification est refusée parce que quelqu’un est en train de taper | Quelqu’un modifie cette zone de texte. L’agent réessaie plus tard ou travaille sur une autre diapositive |
| Une nouvelle présentation est refusée | Vous avez atteint la limite de votre forfait. Supprimez une présentation dont vous n’avez plus besoin, ou demandez à l’agent de travailler dans une présentation existante |
