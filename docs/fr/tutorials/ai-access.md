---
source: 023d2b9821ca
---

# Accès IA

L’**accès IA**, dans le menu de votre avatar sur le tableau de bord, est l’endroit où vous voyez et contrôlez les agents IA qui travaillent dans l’ensemble de votre compte. Un agent qui y figure peut lister vos présentations, en créer de nouvelles à partir d’un modèle ou d’un thème, et modifier celles que vous pouvez modifier, sous vos yeux. L’accès IA fait partie de la version cloud de Parallax.

La plupart des agents se connectent avec votre compte Parallax : Claude avec le plugin Parallax, dans claude.ai, l’application de bureau, Cowork ou Claude Code, et ChatGPT ou une autre application MCP via le serveur MCP de votre compte. Le tutoriel [Agents IA](./ai-agents.md) les présente un par un. Pour un script, ou un agent qui ne peut pas se connecter, créez plutôt un jeton d’accès IA.

Pour partager une seule présentation avec une application de chat IA comme claude.ai ou ChatGPT, utilisez plutôt un [lien de collaborateur IA](./ai-collaborators.md).

## Applications connectées

Chaque application depuis laquelle vous vous connectez apparaît sous **Applications connectées** dans **Accès IA**, avec son nom, son site et sa dernière utilisation. Une application connectée peut créer et modifier des présentations, comme un jeton avec **Peut créer et modifier des présentations**.

Cliquez sur l’icône d’alimentation à côté d’une application pour la désactiver : elle perd l’accès immédiatement, même si elle se reconnecte. **Autoriser à nouveau** lui rend l’accès.

## Ce que l’IA peut faire

Connectée ou munie d’un jeton, une IA dispose de tous les outils d’un lien de collaborateur IA, sur toute présentation que vous pouvez ouvrir, plus six autres :

| Outil | Ce qu’il fait |
|------|--------------|
| `list_decks` | Liste vos présentations, celles partagées avec vous et celles de vos équipes, avec leurs identifiants |
| `create_deck` | Crée une présentation, vierge dans un thème ou à partir d’un modèle |
| `list_templates` | Liste les modèles à partir desquels elle peut commencer |
| `list_themes` | Liste les thèmes, avec l’apparence de chacun |
| `save_theme` | Enregistre l’apparence d’une présentation dans votre bibliothèque de thèmes, ou celle de votre équipe, pour vos autres présentations |
| `submit_plugin` | Soumet un plugin communautaire depuis son dépôt GitHub pour examen, et indique où en sont ses versions |

Chacun des autres outils désigne sa présentation par son identifiant ou par son titre exact. L’IA peut voir ce que vous pouvez voir et modifier ce que vous pouvez modifier : une présentation que vous pouvez seulement consulter, ou qui dépasse la limite de votre forfait, elle peut la lire mais pas la modifier.

Ses modifications apparaissent dans l’éditeur au fur et à mesure, sous le nom de l’application ou du jeton dans les avatars, et une version est enregistrée avant chaque session sur une présentation : vous pouvez donc les annuler depuis l’**Historique**.

Une nouvelle présentation compte dans votre forfait comme n’importe quelle autre. Lorsque vous avez atteint la limite de votre forfait, l’IA est refusée plutôt que d’en créer une qui ferait passer votre plus ancienne présentation en lecture seule.

## Jetons d’accès IA

### Créer un jeton

1. Sur votre tableau de bord, cliquez sur votre avatar en haut à droite et choisissez **Accès IA**.
2. Donnez un nom au jeton, par exemple « Scripts du labo », et choisissez sa durée : 30 jours, 90 jours ou un an.
3. Laissez **Peut créer et modifier des présentations** activé, ou désactivez-le pour un jeton en lecture seule.
4. Cliquez sur **Créer le jeton**, puis sur **Copier**.

Le jeton n’est affiché qu’une seule fois. Si vous le perdez, créez-en un nouveau et révoquez l’ancien.

### Utiliser un jeton

Envoyez le jeton au serveur MCP de votre compte, `https://parallax-presentations.com/mcp`, dans l’en-tête `Authorization: Bearer plx_pat_…`. Dans Claude Code, par exemple :

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Tout autre client MCP capable d’envoyer un en-tête fonctionne de la même façon.

### Révoquer un jeton

Rouvrez **Accès IA** et cliquez sur l’icône de corbeille à côté du jeton. L’agent qui l’utilise perd l’accès immédiatement et disparaît des avatars.
