---
source: f638497da314
---

# Diagrammes de Gantt

Dessinez un calendrier en quelques lignes de texte : des tâches sous forme de barres sur un axe du temps, regroupées en sections, avec des jalons, des flèches de chaque tâche vers celles qui l’attendent, l’avancement et une ligne pour aujourd’hui. Il s’écrit avec la syntaxe gantt de [Mermaid](https://mermaid.js.org/syntax/gantt.html) : un diagramme tiré d’un README ou de vos notes se colle donc tel quel. Pendant la présentation, le diagramme peut se construire une tâche ou une section à la fois.

## En créer un

1. Ouvrez **Graphiques** dans la barre d’outils et cliquez sur **Diagramme de Gantt**.
2. L’éditeur s’ouvre sur une année d’observation : une demande de temps, deux campagnes d’observation, l’analyse et un article. Modifiez le texte à gauche, ou choisissez un autre diagramme dans **Partir de…** : un financement sur trois ans compté en mois, un calendrier de thèse, une version de logiciel, les phases d’une mission spatiale ou un semestre semaine par semaine.
3. Cliquez sur **Insérer**.

Le diagramme se redessine pendant que vous tapez. Si une ligne ne peut pas être lue, l’encadré sous le texte indique laquelle et pourquoi.

Pour le modifier plus tard, double-cliquez sur le diagramme, ou sélectionnez-le et cliquez sur **Modifier le diagramme de Gantt…** dans le panneau de droite.

## Écrire les tâches

Une tâche par ligne : son nom, deux-points, puis quand elle a lieu :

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

Après les deux-points viennent, dans l’ordre :

- **Des étiquettes**, s’il y en a : `done` (dessinée plus pâle), `active` (avec un contour), `crit` (en rouge, pour le chemin critique), `milestone` (un losange).
- **Un identifiant**, si d’autres tâches doivent y faire référence.
- **Un début** : une date, `after id` (elle commence quand cette tâche se termine ; indiquez plusieurs identifiants pour attendre la dernière d’entre elles), ou rien, pour commencer quand la tâche du dessus se termine.
- **Une fin** : une date, une durée (`3d`, `2w`, `4mo`, `1y`) ou `until id` (elle se termine quand cette tâche commence).
- **L’avancement**, si vous voulez : `40%` à la fin remplit cette part de la barre.

| Vous écrivez | Vous obtenez |
|---|---|
| `Task : 2027-01-04, 3w` | Commence le 4 janvier, dure trois semaines |
| `Task : a1, 2027-01-04, 2027-02-01` | Nommée a1, du 4 janvier au 1er février |
| `Task : after a1, 2w` | Deux semaines, à partir de la fin de a1, avec une flèche depuis a1 |
| `Task : 2w` | Deux semaines, à partir de la fin de la tâche du dessus |
| `Launch : milestone, after a1, 0d` | Un losange là où a1 se termine |

Comme dans Mermaid, une fin donnée sous forme de date est le premier jour *après* la tâche : `2027-01-04, 2027-01-06` fait deux jours. Écrivez `inclusiveEndDates` seul sur une ligne pour compter aussi le dernier jour.

Le nom d’une tâche peut contenir deux-points (`Phase A: concept :a, 2024-01-01, 18mo`) ; ce sont les derniers deux-points de la ligne qui introduisent le calendrier.

### Autres lignes

- `title Text` place un titre au-dessus du diagramme.
- `section Name` commence une section. Chaque section a une couleur et une ligne d’en-tête.
- `dateFormat` indique comment les dates sont écrites : `YYYY-MM-DD` (par défaut), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM`, etc. `2027-01-04` est toujours compris.
- `today 2027-03-15` trace une ligne pointillée intitulée Aujourd’hui ; `marker 2027-06-01 Proposal due` en trace une avec votre libellé. Jusqu’à 12.
- La ligne `gantt` de Mermaid, `axisFormat`, `excludes` et autres sont ignorées, pour que les diagrammes collés fonctionnent quand même.

### Mois, trimestres et années sans dates

Les demandes de financement et les plans de cours se comptent en mois ou en semaines, pas en dates. Écrivez `dateFormat number` et donnez à chaque tâche un début et une durée en unités comptées à partir de 0 :

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` donne le libellé de l’axe, et `group 12 Year` ajoute au-dessus une ligne qui regroupe les mois en Year 1, Year 2, etc. L’axe numérote les unités à partir de 1 : une tâche à `0, 9` occupe donc les mois 1 à 9.

## Apparence

- **Couleurs** : pour une diapositive sombre ou claire. Un nouveau diagramme s’accorde avec la diapositive sur laquelle il se trouve.
- **Noms des tâches** : dans une colonne à gauche, ou sur les barres (dans la barre quand il y a la place, sinon juste après), ce qui laisse plus de place au temps.
- **Flèches** : de chaque tâche vers celles qui commencent `after` elle. Décochez pour les masquer.

L’axe choisit lui-même son échelle selon la durée couverte par le diagramme : jours sous les mois, semaines sous les mois, mois sous les années, trimestres sous les années, ou années.

## L’afficher pas à pas

Dans **Étapes** de l’éditeur, choisissez **Par tâche** ou **Par section**. Chaque clic fait alors pousser la barre de la tâche suivante (ou de la section suivante) depuis son début, dans l’ordre où elles sont écrites. Les flèches apparaissent avec la plus tardive des deux tâches qu’elles relient. Les marqueurs sont visibles dès le début. **Estomper les étapes précédentes** atténue ce qui est déjà affiché.

Cliquez sur **Aperçu de l’animation** pour parcourir les étapes comme dans la diapositive présentée (→ et ←). **Première étape à l’étape de la diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive.

Le canevas affiche toujours toutes les tâches. En PDF, chaque étape a sa propre page.

## L’exporter

- **Copier en Mermaid**, dans le panneau de droite ou dans l’éditeur, copie le diagramme sous forme de bloc Mermaid pour GitHub, GitLab ou Obsidian. Ce que Mermaid ne lit pas est laissé de côté : marqueurs, avancement, `units` et `group`. Un diagramme en unités simples (`dateFormat number`) ne s’affichera pas dans Mermaid.
- **SVG**, dans l’éditeur, copie le dessin sous forme de texte d’un fichier SVG.
- L’export **PowerPoint (.pptx)** place le diagramme sur sa diapositive sous forme d’image.
